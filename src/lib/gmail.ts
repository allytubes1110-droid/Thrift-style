import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const RECIPIENT_EMAIL = 'paivaalicia79@gmail.com';

export const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
// Keep OAuth access token strictly in memory — never persist in localStorage/sessionStorage.
let cachedAccessToken: string | null = null;

export function initAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthCleared?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthCleared?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthCleared?.();
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Gmail permission. Please try signing in again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearCachedToken(): void {
  cachedAccessToken = null;
}

export async function logout(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/.test(value);
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function encodeMimeHeader(text: string): string {
  const clean = sanitizeHeaderValue(text);
  if (/[^\x20-\x7E]/.test(clean)) {
    return `=?UTF-8?B?${encodeUtf8Base64(clean)}?=`;
  }
  return clean;
}

function encodeBase64Url(text: string): string {
  return encodeUtf8Base64(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export class GmailAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GmailAuthError';
  }
}

export interface SendOrderEmailParams {
  subject: string;
  bodyText: string;
  replyTo?: string;
}

export async function sendOrderEmailViaGmail({
  subject,
  bodyText,
  replyTo,
}: SendOrderEmailParams): Promise<{ id: string }> {
  const token = getAccessToken();
  if (!token) {
    throw new GmailAuthError('Please sign in with Google to send your order request.');
  }

  const headers: string[] = [`To: ${RECIPIENT_EMAIL}`];
  const cleanReplyTo = replyTo ? sanitizeHeaderValue(replyTo) : '';
  if (cleanReplyTo && isValidEmail(cleanReplyTo)) {
    headers.push(`Reply-To: ${cleanReplyTo}`);
  }
  headers.push(`Subject: ${encodeMimeHeader(subject)}`);
  headers.push('MIME-Version: 1.0');
  headers.push('Content-Type: text/plain; charset=UTF-8');
  headers.push('Content-Transfer-Encoding: 8bit');

  const rawMessage = [...headers, '', bodyText.replace(/\r?\n/g, '\r\n')].join('\r\n');
  const encodedRaw = encodeBase64Url(rawMessage);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: encodedRaw }),
  });

  if (response.status === 401 || response.status === 403) {
    cachedAccessToken = null;
    throw new GmailAuthError('Your Gmail session expired or lacks send permission. Please sign in again.');
  }

  if (!response.ok) {
    let detail = 'Unable to send email through Gmail right now.';
    try {
      const payload = (await response.json()) as { error?: { message?: string } };
      if (payload?.error?.message) {
        detail = payload.error.message;
      }
    } catch {
      // Keep default friendly message
    }
    throw new Error(detail);
  }

  const data = (await response.json()) as { id?: string };
  return { id: data.id || 'sent' };
}
