/**
 * OBOP REST API client for VenueDesk.
 *
 * Talks to the obop instance's REST API using a bearer token.
 * Configure VITE_OBOP_URL and VITE_OBOP_TOKEN in .env or at build time.
 */

const BASE = import.meta.env.VITE_OBOP_URL ?? "http://127.0.0.1:8080";
const TOKEN = import.meta.env.VITE_OBOP_TOKEN ?? "dev-admin";

export interface ListResult<T> {
  rows: T[];
  total: number;
}

export interface ApiError {
  code: string;
  message: string;
}

class ObopApiError extends Error {
  status: number;
  body: ApiError;
  constructor(status: number, body: ApiError) {
    super(body.message);
    this.name = "ObopApiError";
    this.status = status;
    this.body = body;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({
      code: "unknown",
      message: res.statusText,
    }))) as ApiError;
    throw new ObopApiError(res.status, err);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Generic CRUD ────────────────────────────────────────────────────────────

export function list<T>(
  model: string,
  params?: { filter?: string; order?: string; limit?: number },
): Promise<ListResult<T>> {
  const q = new URLSearchParams();
  if (params?.filter) q.set("filter", params.filter);
  if (params?.order) q.set("order", params.order);
  if (params?.limit) q.set("limit", String(params.limit));
  const qs = q.toString();
  return request("GET", `/call/${model}/list${qs ? `?${qs}` : ""}`);
}

export function get<T>(model: string, id: string): Promise<T> {
  return request("GET", `/call/${model}/get?id=${encodeURIComponent(id)}`);
}

export function create<T>(model: string, fields: Record<string, unknown>): Promise<T> {
  return request("POST", `/call/${model}/create`, fields);
}

export function update<T>(
  model: string,
  id: string,
  fields: Record<string, unknown>,
): Promise<T> {
  return request("POST", `/call/${model}/update`, { id, ...fields });
}

export function runAction<T>(
  model: string,
  action: string,
  id: string,
): Promise<T> {
  return request("POST", `/call/${model}/${action}`, { id });
}

export function search<T>(
  model: string,
  params?: { filter?: string; order?: string; limit?: number },
): Promise<ListResult<T>> {
  const q = new URLSearchParams();
  if (params?.filter) q.set("filter", params.filter);
  if (params?.order) q.set("order", params.order);
  if (params?.limit) q.set("limit", String(params.limit));
  const qs = q.toString();
  return request("GET", `/call/${model}/search${qs ? `?${qs}` : ""}`);
}

export { ObopApiError };
