import { HttpErrorResponse } from '@angular/common/http';
import { CIVITI_MCP_ADMIN_URL, CIVITI_MCP_ORIGIN } from '../../../constants/urls';
import {
  ADMIN_CONNECTOR_CLIENT_ID,
  CIVITI_AUTH_HOST,
  CLAUDE_CODE_ADMIN_COMMAND,
  accessErrorKind,
  isAccessAnswer,
  tokenSubject,
} from './admin-assistant.data';

/** A JWT with real base64url segments: no padding, `-` and `_` where base64 has `+` and `/`. */
function fakeJwt(claims: Record<string, unknown>): string {
  const encode = (value: unknown): string => {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    const binary = Array.from(bytes, b => String.fromCharCode(b)).join('');
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.c2lnbmF0dXJl`;
}

describe('admin assistant data', () => {
  it('points the admin connector at /mcp/admin on the Civiti MCP origin', () => {
    expect(CIVITI_MCP_ADMIN_URL.startsWith(CIVITI_MCP_ORIGIN)).toBeTrue();
    expect(CIVITI_MCP_ADMIN_URL.endsWith('/mcp/admin')).toBeTrue();
  });

  it('uses the pre-registered admin client for claude.ai', () => {
    expect(ADMIN_CONNECTOR_CLIENT_ID).toBe('claude-ai-admin');
  });

  it('names the real host of the approval page', () => {
    // The admin checks the address bar against this; a wrong value would teach them to trust a fake.
    expect(CIVITI_AUTH_HOST).toBe('civiti-auth-production.up.railway.app');
  });

  it('adds the admin connector to Claude Code at user scope with the claude-code client', () => {
    expect(CLAUDE_CODE_ADMIN_COMMAND).toContain('--client-id claude-code');
    expect(CLAUDE_CODE_ADMIN_COMMAND).toContain('-s user');
    expect(CLAUDE_CODE_ADMIN_COMMAND).toContain('--transport http');
    expect(CLAUDE_CODE_ADMIN_COMMAND.endsWith(` ${CIVITI_MCP_ADMIN_URL}`)).toBeTrue();
  });

  it('maps a failed request to what the page says', () => {
    const status = (s: number) => new HttpErrorResponse({ status: s });
    expect(accessErrorKind(status(0))).toBe('offline');
    expect(accessErrorKind(status(401))).toBe('session');
    expect(accessErrorKind(status(403))).toBe('forbidden');
    expect(accessErrorKind(status(404))).toBe('no-profile');
    expect(accessErrorKind(status(500))).toBe('server');
    expect(accessErrorKind(status(503))).toBe('server');
    expect(accessErrorKind(new Error('boom'))).toBe('server');
  });

  it('accepts only a real boolean as the state', () => {
    expect(isAccessAnswer({ enabled: true })).toBeTrue();
    expect(isAccessAnswer({ enabled: false })).toBeTrue();
    expect(isAccessAnswer({ enabled: 'true' })).toBeFalse();
    expect(isAccessAnswer({})).toBeFalse();
    expect(isAccessAnswer(null)).toBeFalse();
  });

  describe('tokenSubject', () => {
    const id = '6f1c2a9e-4b7d-4e2a-9c1f-0a1b2c3d4e5f';

    it('reads sub from a base64url payload, whatever else it carries', () => {
      // Diacritics and these bytes put `-` and `_` into the base64url text.
      const token = fakeJwt({ sub: id, name: 'Ștefan Țăranu', note: '>>>???', role: 'authenticated' });
      expect(token.split('.')[1]).toMatch(/[-_]/);
      expect(token).not.toContain('=');
      expect(tokenSubject(token)).toBe(id);
    });

    it('returns null for anything that is not a readable JWT', () => {
      expect(tokenSubject(null)).toBeNull();
      expect(tokenSubject('')).toBeNull();
      expect(tokenSubject('not-a-jwt')).toBeNull();
      expect(tokenSubject('a.%%%.c')).toBeNull();
      expect(tokenSubject(fakeJwt({ role: 'authenticated' }))).toBeNull();
      expect(tokenSubject(fakeJwt({ sub: 42 }))).toBeNull();
    });
  });
});
