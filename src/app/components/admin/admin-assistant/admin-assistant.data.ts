import { HttpErrorResponse } from '@angular/common/http';
import { CIVITI_MCP_ADMIN_URL } from '../../../constants/urls';

/** Where this page lives. The sign-in link brings the admin back here. */
export const ADMIN_ASSISTANT_PATH = '/admin/asistent-ai';

/** The pre-registered OAuth client the claude.ai admin connector must use. */
export const ADMIN_CONNECTOR_CLIENT_ID = 'claude-ai-admin';

/** The pre-registered OAuth client for Claude Code. */
export const CLAUDE_CODE_CLIENT_ID = 'claude-code';

/** The host of Civiti's sign-in and approval pages, as the admin sees it in the address bar. */
export const CIVITI_AUTH_HOST = 'civiti-auth-production.up.railway.app';

/** User scope, so the server works from any directory and not only where the command ran. */
export const CLAUDE_CODE_ADMIN_COMMAND =
  `claude mcp add --transport http --client-id ${CLAUDE_CODE_CLIENT_ID} -s user civiti-admin ${CIVITI_MCP_ADMIN_URL}`;

/** Why a request about the access failed, as far as the page needs to tell. */
export type AccessErrorKind = 'offline' | 'session' | 'forbidden' | 'no-profile' | 'server';

/**
 * Maps a failed request to what the page says. It reads the status only, never the
 * server's English problem text.
 */
export function accessErrorKind(error: unknown): AccessErrorKind {
  const status = error instanceof HttpErrorResponse ? error.status : -1;
  switch (status) {
    case 0:
      return 'offline';
    case 401:
      return 'session';
    case 403:
      return 'forbidden';
    case 404:
      return 'no-profile';
    default:
      return 'server';
  }
}

/** Why a change failed, as the second sentence of the error notice. */
export const CHANGE_ERROR_REASON: Record<Exclude<AccessErrorKind, 'session'>, string> = {
  offline: 'Nu am putut contacta Civiti. Verifică conexiunea la internet și încearcă din nou.',
  forbidden: 'Nu poți schimba accesul pentru alt cont. Reîncarcă pagina.',
  'no-profile': 'Nu am găsit profilul tău Civiti. Termină înregistrarea contului, apoi revino pe această pagină.',
  server: 'Civiti nu a putut finaliza cererea. Încearcă din nou peste câteva momente.',
};

/** Why the state could not be read when the page opened. */
export const READ_ERROR_TEXT: Record<Exclude<AccessErrorKind, 'session'>, string> = {
  offline: 'Nu am putut verifica dacă accesul e pornit. Verifică conexiunea la internet și încearcă din nou.',
  forbidden: 'Contul cu care ești autentificat nu poate vedea această setare. Reîncarcă pagina.',
  'no-profile': 'Nu am găsit profilul tău Civiti. Termină înregistrarea contului, apoi revino pe această pagină.',
  server: 'Nu am putut verifica dacă accesul e pornit. Încearcă din nou peste câteva momente.',
};

/** Only a server answer with a real boolean counts as the state. */
export function isAccessAnswer(value: unknown): value is { enabled: boolean } {
  return typeof value === 'object' && value !== null && typeof (value as { enabled?: unknown }).enabled === 'boolean';
}

/**
 * The `sub` of a JWT, decoded WITHOUT verifying it. Used only to compare the account
 * a request will act for with the account the page was opened for; the server checks
 * the signature. Returns null for anything that is not a readable JWT.
 */
export function tokenSubject(token: string | null | undefined): string | null {
  const payload = token?.split('.')[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
    const sub = typeof claims === 'object' && claims !== null ? (claims as { sub?: unknown }).sub : undefined;
    return typeof sub === 'string' && sub.length > 0 ? sub : null;
  } catch {
    return null;
  }
}
