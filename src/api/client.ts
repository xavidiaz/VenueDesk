/**
 * OBOP REST API client for VenueDesk.
 *
 * Every model command is POST /api/{model}/{command} with a JSON body.
 * In production VITE_OBOP_URL is empty: the app calls /api/... on its own
 * origin and nginx proxies it to OBOP with the real token added.
 */

const BASE = import.meta.env.VITE_OBOP_URL ?? "";
const ENV_TOKEN = import.meta.env.VITE_OBOP_TOKEN ?? "";

/** Runtime session token set by the auth flow. */
let sessionToken: string | null = null;

export function setSessionToken(token: string | null): void {
  sessionToken = token;
}

/** Called by AuthContext so the client can trigger logout on 401. */
let onAuthError: (() => void) | null = null;
export function setAuthErrorHandler(handler: (() => void) | null): void {
  onAuthError = handler;
}


// ── Filter and order types ──────────────────────────────────────────────────

export type FilterOp =
  | "eq"
  | "ne"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "contains"
  | "in"
  | "is_null";

export interface FilterCondition {
  field: string;
  op: FilterOp;
  value: unknown;
}

export interface OrderKey {
  field: string;
  dir?: "asc" | "desc";
}

// ── Response types ──────────────────────────────────────────────────────────

/** Wrapped response from every command: {"value": T, "denied": string[]} */
interface ApiResponse<T> {
  value: T;
  denied: string[];
}

/** Search returns {rows, total} inside value. */
export interface SearchResult<T> {
  rows: T[];
  total: number;
}

/** Agent token: command needs approval. */
export interface ApprovalRequired {
  approval_required: true;
  plan_id: string;
}

export interface ApiError {
  error: string;
  code?: string;
  hint?: string;
}

class ObopApiError extends Error {
  status: number;
  body: ApiError;
  constructor(status: number, body: ApiError) {
    super(body.error ?? body.code ?? "request failed");
    this.name = "ObopApiError";
    this.status = status;
    this.body = body;
  }
}

// ── Core request ────────────────────────────────────────────────────────────

async function post<T>(path: string, body: unknown = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = ENV_TOKEN || sessionToken || "";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    if (res.status === 401 && onAuthError) {
      onAuthError();
      throw new ObopApiError(res.status, { error: "Session expired" });
    }
    const err = (await res.json().catch(() => ({
      error: res.statusText,
    }))) as ApiError | ApprovalRequired;
    if ("approval_required" in err) {
      throw new ObopApprovalError(err as ApprovalRequired);
    }
    throw new ObopApiError(res.status, err as ApiError);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Unwrap the {"value": T, "denied": [...]} envelope. */
async function call<T>(
  model: string,
  command: string,
  body: unknown = {},
): Promise<T> {
  const r = await post<ApiResponse<T>>(`/api/${model}/${command}`, body);
  return r.value;
}

// ── Approval error (202) ────────────────────────────────────────────────────

class ObopApprovalError extends Error {
  planId: string;
  constructor(r: ApprovalRequired) {
    super("This action needs approval.");
    this.name = "ObopApprovalError";
    this.planId = r.plan_id;
  }
}

// ── Generic commands ────────────────────────────────────────────────────────

/**
 * `list` returns a plain array (no envelope).
 * Accepts filter (array of {field,op,value}), order (array of {field,dir}), limit.
 */
export function list<T>(
  model: string,
  params?: {
    filter?: FilterCondition[];
    order?: OrderKey[];
    limit?: number;
  },
): Promise<T[]> {
  const body: Record<string, unknown> = {};
  if (params?.filter?.length) body.filter = params.filter;
  if (params?.order?.length) body.order = params.order;
  if (params?.limit) body.limit = params.limit;
  return call<T[]>(model, "list", body);
}

/**
 * `search` returns {rows, total} inside value.
 * Accepts the same as list plus after, total, updated_since.
 */
export function search<T>(
  model: string,
  params?: {
    filter?: FilterCondition[];
    order?: OrderKey[];
    limit?: number;
  },
): Promise<SearchResult<T>> {
  const body: Record<string, unknown> = {};
  if (params?.filter?.length) body.filter = params.filter;
  if (params?.order?.length) body.order = params.order;
  if (params?.limit) body.limit = params.limit;
  return call<SearchResult<T>>(model, "search", body);
}

export function get<T>(model: string, id: string): Promise<T> {
  return call<T>(model, "get", { id });
}

export function create<T>(
  model: string,
  fields: Record<string, unknown>,
): Promise<T> {
  return call<T>(model, "create", fields);
}

export function update<T>(
  model: string,
  id: string,
  fields: Record<string, unknown>,
): Promise<T> {
  return call<T>(model, "update", { id, ...fields });
}

export function runAction<T>(
  model: string,
  action: string,
  id: string,
): Promise<T> {
  return call<T>(model, action, { id });
}

export { ObopApiError, ObopApprovalError };
