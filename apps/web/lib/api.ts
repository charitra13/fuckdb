/* NOTE: prefer explicit 'unknown' over 'any' to keep strict typing.
   This file previously disabled the no-explicit-any rule; replace uses
   of `any` with `unknown` and narrow where needed. */
/*
  API client for FuckDB frontend
  - Wraps HTTPS REST calls to the FastAPI backend
  - Uses cookies for auth (credentials: 'include')
*/

export const API_BASE: string = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

// ---------- Helpers ----------

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = RequestInit & {
  parse?: "json" | "text" | "raw";
  requireAuth?: boolean;
};

async function request<T = unknown>(path: string, method: HttpMethod, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;

  const headers: HeadersInit = {
    Accept: "application/json",
  };

  const init: RequestInit = {
    method,
    credentials: "include", // send cookies for auth
    headers,
    ...opts,
  };

  if (body !== undefined) {
    // Narrow headers to a string map for safe assignment
    const headersRecord = headers as Record<string, string>;
    headersRecord["Content-Type"] = "application/json";
    init.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const res = await fetch(url, init);

  // Try to parse JSON, but allow text if requested
  const contentType = res.headers.get("content-type") || "";
  const shouldParseJson = (opts.parse ?? "json") === "json" && contentType.includes("application/json");
  const data = shouldParseJson ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    // Normalize error shape
    const msg = (data && (data as any).message) || (data && (data as any).detail) || res.statusText || "Request failed";
    const err = new Error(msg) as unknown as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data as T;
}

// Some endpoints return different shapes; helpers normalize
function unwrapData<T = unknown>(payload: unknown, key?: string): T {
  if (!payload) return payload as T;
  if (typeof payload === "object" && payload !== null) {
    const p = payload as Record<string, unknown>;
    if (key && p[key] !== undefined) return p[key] as T;
    if (p.data !== undefined) return p.data as T;
  }
  return payload as unknown as T;
}

// ---------- Types (UI-friendly) ----------

export type Project = {
  id: string;
  owner_id?: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt?: string | null;
};

export type Column = {
  name: string;
  type: string; // e.g., varchar(255)
  isPK?: boolean;
  isFK?: boolean;
  isNullable?: boolean;
  description?: string;
};

export type Table = {
  name: string;
  type: "fact" | "dimension" | "bridge" | "staging" | string;
  description?: string;
  columns: Column[];
};

export type Schema = {
  name: string;
  icon?: string;
  tables: Record<string, Table>;
};

// Version metadata returned by the backend
export type VersionInfo = {
  version: number;
  name?: string;
  description?: string;
  created_at?: string;
  is_latest?: boolean;
  // allow additional fields from backend
  [key: string]: unknown;
};

// Backend dictionary structures (partial)
export type BackendDictionary = {
  project_id: string;
  version: number;
  name?: string;
  description?: string;
  schemas: Array<{ name: string; description?: string; tables: Array<unknown> } | unknown> | Record<string, unknown>;
  relationships?: unknown[];
  erd?: unknown;
  metadata?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
};

// Map Supabase project row -> UI Project
function mapApiProject(p: unknown): Project {
  const rp = (p as Record<string, unknown>) || {};
  return {
    id: String(rp.id ?? ""),
    owner_id: typeof rp.owner_id === 'string' ? (rp.owner_id as string) : undefined,
    name: String(rp.name ?? ""),
    description: typeof rp.description === 'string' ? rp.description : undefined,
    createdAt: String(rp.created_at ?? new Date().toISOString()),
    updatedAt: (rp.updated_at as string) ?? (rp.created_at as string) ?? null,
  };
}

// Map Backend dictionary -> UI schemas record
export function mapDictionaryToSchemasUI(dict: BackendDictionary): Record<string, Schema> {
  const result: Record<string, Schema> = {};
  if (!dict) return result;

  // Handle new MongoDB structure where schemas is an object with tables array
  if (dict.schemas && typeof dict.schemas === 'object' && !Array.isArray(dict.schemas)) {
    const schemasObj = dict.schemas as Record<string, unknown> | undefined;
    // Check if it has a 'tables' property with an array
    if (schemasObj && Array.isArray(schemasObj.tables)) {
      // Group tables by their schema_name property
      const tablesBySchema: Record<string, unknown[]> = {}

      for (const table of (schemasObj.tables as unknown[])) {
        const t = table as Record<string, unknown>;
        const schemaName = (t.schema_name as string) || (t.schemaName as string) || "public";
        if (!tablesBySchema[schemaName]) {
          tablesBySchema[schemaName] = [];
        }
        tablesBySchema[schemaName].push(table as unknown);
      }

      // Process each schema group
      for (const [schemaName, schemaTables] of Object.entries(tablesBySchema)) {
        const tables: Record<string, Table> = {};

        for (const tRaw of schemaTables) {
          const t = tRaw as Record<string, unknown>;
          const tableName = String(t.name ?? "");
          const tableType = String(t.table_type ?? t.type ?? "dimension") as Table["type"];
          const columnsArr: unknown[] = Array.isArray(t.columns) ? (t.columns as unknown[]) : [];
          const columns: Column[] = columnsArr.map((cRaw: unknown) => {
            const c = cRaw as Record<string, unknown>;
            return {
              name: String(c.name ?? ""),
              type: String(c.data_type ?? c.type ?? "text"),
              isPK: String(c.key) === "PK" || String(c.key) === "PRIMARY" || c.isPK === true,
              isFK: String(c.key) === "FK" || String(c.key) === "FOREIGN" || c.isFK === true,
              isNullable: c.nullable !== false,
              description: typeof c.description === 'string' ? c.description : undefined,
            };
          });
          tables[tableName] = {
            name: tableName,
            type: tableType,
            description: typeof t.description === 'string' ? t.description : undefined,
            columns,
          };
        }

        result[schemaName] = {
          name: schemaName,
          tables,
        };
      }

      return result;
    }
  }

  // Handle old array format for backward compatibility
  if (Array.isArray(dict.schemas)) {
    for (const sRaw of dict.schemas as unknown[]) {
      const s = sRaw as Record<string, unknown>;
      const schemaName = String(s.name ?? "public");
      const tablesArr: unknown[] = Array.isArray(s.tables) ? (s.tables as unknown[]) : [];
      const tables: Record<string, Table> = {};

      for (const tRaw of tablesArr) {
        const t = tRaw as Record<string, unknown>;
        const tableName = String(t.name ?? "");
        const tableType = String(t.table_type ?? t.type ?? "dimension") as Table["type"];
        const columnsArr: unknown[] = Array.isArray(t.columns) ? (t.columns as unknown[]) : [];
        const columns: Column[] = columnsArr.map((cRaw: unknown) => {
          const c = cRaw as Record<string, unknown>;
          return {
            name: String(c.name ?? ""),
            type: String(c.data_type ?? c.type ?? "text"),
            isPK: String(c.key) === "PRIMARY" || c.isPK === true,
            isFK: String(c.key) === "FOREIGN" || c.isFK === true,
            isNullable: c.nullable !== false,
            description: typeof c.description === 'string' ? c.description : undefined,
          };
        });
        tables[tableName] = {
          name: tableName,
          type: tableType,
          description: typeof t.description === 'string' ? t.description : undefined,
          columns,
        };
      }

      result[schemaName] = {
        name: schemaName,
        tables,
      };
    }
  }

  return result;
}

// ---------- API: Auth ----------
export const authApi = {
  signup: (email: string, password: string, full_name?: string) =>
    request("/api/v1/auth/signup", "POST", { email, password, full_name }),

  login: (email: string, password: string) =>
    request("/api/v1/auth/login", "POST", { email, password }),

  logout: () => request("/api/v1/auth/logout", "POST"),

  me: () => request("/api/v1/auth/me", "GET"),

  profile: () => request("/api/v1/auth/profile", "GET"),
};

// ---------- API: Projects ----------
export const projectsApi = {
  async list(limit = 100, offset = 0): Promise<Project[]> {
    const res = await request<any>(`/api/v1/projects?limit=${limit}&offset=${offset}`, "GET");
    // projects endpoint returns { status, projects, total }
    const items = (res && res.projects) || unwrapData(res, "projects") || [];
    return items.map(mapApiProject);
  },

  async create(input: { name: string; description?: string | null }): Promise<Project> {
    const res = await request<any>("/api/v1/projects", "POST", input);
    // returns { status, project }
    const detail = (res && res.project) || unwrapData(res, "project") || res;
    return mapApiProject(detail);
  },

  async get(projectId: string): Promise<Project> {
    const res = await request<any>(`/api/v1/projects/${projectId}`, "GET");
    const detail = (res && res.project) || unwrapData(res, "project") || res;
    return mapApiProject(detail);
  },

  async update(projectId: string, input: { name?: string; description?: string | null }): Promise<Project> {
    const res = await request<any>(`/api/v1/projects/${projectId}`, "PUT", input);
    const detail = (res && res.project) || unwrapData(res, "project") || res;
    return mapApiProject(detail);
  },

  async remove(projectId: string): Promise<{ status: string } | void> {
    const res = await request<any>(`/api/v1/projects/${projectId}`, "DELETE");
    return res;
  },
};

// ---------- API: Versions ----------
export const versionsApi = {
  async list(projectId: string): Promise<VersionInfo[]> {
    const res = await request<any>(`/api/v1/projects/${projectId}/versions`, "GET");
    const data = unwrapData(res) as any;
    return (data?.versions ?? []) as VersionInfo[];
  },

  async latest(projectId: string): Promise<{ version: VersionInfo | null; dictionary: BackendDictionary | null }> {
    const res = await request<any>(`/api/v1/projects/${projectId}/versions/latest`, "GET");
    const data = unwrapData(res) as any;

    if (!data) {
      return { version: null, dictionary: null };
    }

    // Normalize version field: backend sometimes returns a number or an object
    let v: VersionInfo | null = null;
    if (data.version !== undefined && data.version !== null) {
      if (typeof data.version === 'number') {
        v = { version: data.version } as VersionInfo;
      } else if (typeof data.version === 'object') {
        v = data.version as VersionInfo;
      }
    }

    return {
      version: v,
      dictionary: data?.dictionary ?? null,
    };
  },

  async get(projectId: string, version: number): Promise<{ version: VersionInfo | null; dictionary: BackendDictionary | null }> {
    const res = await request<any>(`/api/v1/projects/${projectId}/versions/${version}`, "GET");
    const data = unwrapData(res) as any;

    let v: VersionInfo | null = null;
    if (data?.version !== undefined && data?.version !== null) {
      if (typeof data.version === 'number') {
        v = { version: data.version } as VersionInfo;
      } else if (typeof data.version === 'object') {
        v = data.version as VersionInfo;
      }
    }

    return { version: v, dictionary: data?.dictionary ?? null };
  },

  create: (projectId: string, payload: any) => request(`/api/v1/projects/${projectId}/versions`, "POST", payload),
  update: (projectId: string, version: number, payload: any) => request(`/api/v1/projects/${projectId}/versions/${version}`, "PUT", payload),
  remove: (projectId: string, version: number) => request(`/api/v1/projects/${projectId}/versions/${version}`, "DELETE"),
};

// ---------- API: Tables (paths reflect backend) ----------
export const tablesApi = {
  list: (projectId: string, version: number, schema_name = "public") =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables?schema_name=${encodeURIComponent(schema_name)}`, "GET"),

  create: (projectId: string, version: number, payload: any) =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables`, "POST", payload),

  get: (projectId: string, version: number, table_name: string, schema_name = "public") =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables/${encodeURIComponent(table_name)}?schema_name=${encodeURIComponent(schema_name)}`, "GET"),

  patch: (projectId: string, version: number, table_name: string, payload: any) =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables/${encodeURIComponent(table_name)}`, "PATCH", payload),

  remove: (projectId: string, version: number, table_name: string, schema_name = "public") =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables/${encodeURIComponent(table_name)}?schema_name=${encodeURIComponent(schema_name)}`, "DELETE"),
  
  deleteColumn: (projectId: string, version: number, table_name: string, column_name: string, schema_name = "public") =>
    request(`/api/v1/tables/projects/${projectId}/versions/${version}/tables/${encodeURIComponent(table_name)}/columns/${encodeURIComponent(column_name)}?schema_name=${encodeURIComponent(schema_name)}`, "DELETE"),
};

// ---------- API: Health ----------
export const healthApi = {
  root: () => request("/", "GET"),
  health: () => request("/health", "GET"),
};