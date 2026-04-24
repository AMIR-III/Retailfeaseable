import { config } from '../config';

export class OdooError extends Error {
  code?: number;
  data?: unknown;
  constructor(message: string, code?: number, data?: unknown) {
    super(message);
    this.name = 'OdooError';
    this.code = code;
    this.data = data;
  }
}

let sessionCookie: string | null = null;

export function setSessionCookie(cookie: string | null) {
  sessionCookie = cookie;
}

export function getSessionCookie() {
  return sessionCookie;
}

function extractSessionCookie(headers: Headers): string | null {
  // React Native exposes combined Set-Cookie via get('set-cookie').
  const raw = headers.get('set-cookie');
  if (!raw) return null;
  const match = raw.match(/session_id=([^;]+)/);
  return match ? match[1] : null;
}

type JsonRpcResponse<T> = {
  jsonrpc: '2.0';
  id: number | null;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
};

let rpcId = 0;

async function jsonRpc<T>(path: string, params: Record<string, unknown>): Promise<T> {
  const url = `${config.odooUrl}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (sessionCookie) {
    headers['Cookie'] = `session_id=${sessionCookie}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'call',
      id: ++rpcId,
      params,
    }),
  });

  const newCookie = extractSessionCookie(res.headers);
  if (newCookie) sessionCookie = newCookie;

  if (!res.ok) {
    throw new OdooError(`HTTP ${res.status} calling ${path}`, res.status);
  }

  const body: JsonRpcResponse<T> = await res.json();
  if (body.error) {
    throw new OdooError(body.error.message, body.error.code, body.error.data);
  }
  if (body.result === undefined) {
    throw new OdooError('Empty response from Odoo', undefined, body);
  }
  return body.result;
}

/**
 * Authenticate against Odoo's web session endpoint. Returns session info
 * and stashes the session cookie for subsequent calls.
 */
export async function authenticate(login: string, password: string) {
  return jsonRpc<{
    uid: number;
    name: string;
    username: string;
    partner_id: number;
    session_id?: string;
  }>('/web/session/authenticate', {
    db: config.odooDb,
    login,
    password,
  });
}

export async function destroySession() {
  try {
    await jsonRpc<void>('/web/session/destroy', {});
  } finally {
    sessionCookie = null;
  }
}

/**
 * Call a model method using Odoo's standard dataset endpoint.
 * Equivalent to: env[model].method(*args, **kwargs)
 */
export async function callKw<T>(
  model: string,
  method: string,
  args: unknown[] = [],
  kwargs: Record<string, unknown> = {},
): Promise<T> {
  return jsonRpc<T>('/web/dataset/call_kw', {
    model,
    method,
    args,
    kwargs,
  });
}
