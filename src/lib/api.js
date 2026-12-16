const PREFIX = "checkmeow_entity_";
const AUTH_KEY = "checkmeow_auth_user";

export const DEFAULT_USER = {
  id: "local-player-1",
  uid: "local-player-1",
  name: "Whiskers",
  full_name: "Whiskers",
  email: "whiskers@checkmeow.local",
  role: "user",
};

const memoryStore = new Map();
const listeners = new Map();

function hasStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readList(entity) {
  const key = PREFIX + entity;
  if (hasStorage()) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore corrupted storage
    }
    return null;
  }
  return memoryStore.get(key) || null;
}

function writeList(entity, items) {
  const key = PREFIX + entity;
  if (hasStorage()) {
    window.localStorage.setItem(key, JSON.stringify(items));
  } else {
    memoryStore.set(key, items);
  }
}

function emit(entity, event) {
  const set = listeners.get(entity);
  if (!set) return;
  for (const cb of set) {
    try {
      cb(event);
    } catch {
      // ignore subscriber errors
    }
  }
}

const SEED_DATA = {
  Tournament: [
    { id: "t-1", name: "10+0 Rapid Arena", kind: "arena", time_control: "10+0", duration_min: 120, base_players: 4601, players: [], created_date: "2026-01-01T10:00:00.000Z" },
    { id: "t-2", name: "15+10 Rapid Swiss", kind: "swiss", time_control: "15+10", duration_min: 180, base_players: 582, players: [], created_date: "2026-01-01T09:00:00.000Z" },
    { id: "t-3", name: "3+0 Blitz Swiss", kind: "swiss", time_control: "3+0", duration_min: 43, base_players: 47, players: [], created_date: "2026-01-01T08:00:00.000Z" },
    { id: "t-4", name: "1+0 Bullet Arena", kind: "arena", time_control: "1+0", duration_min: 60, base_players: 933, players: [], created_date: "2026-01-01T07:00:00.000Z" },
    { id: "t-5", name: "Chess960 Arena", kind: "arena", variant: "chess960", time_control: "5+0", duration_min: 60, base_players: 210, players: [], created_date: "2026-01-01T06:00:00.000Z" },
  ],
  Rating: [
    { id: "r-rapid", uid: "local-player-1", format: "rapid", rating: 1580, rd: 75, vol: 0.06, games: 12, username: "Whiskers", created_date: "2026-01-01T00:00:00.000Z" },
    { id: "r-blitz", uid: "local-player-1", format: "blitz", rating: 1525, rd: 85, vol: 0.06, games: 8, username: "Whiskers", created_date: "2026-01-01T00:00:00.000Z" },
    { id: "r-bullet", uid: "local-player-1", format: "bullet", rating: 1490, rd: 95, vol: 0.06, games: 5, username: "Whiskers", created_date: "2026-01-01T00:00:00.000Z" },
  ],
  Game: [
    {
      id: "g-seed-1",
      status: "finished",
      variant: "standard",
      time_control: "10+0",
      rated: true,
      whiteUid: "local-player-1",
      blackUid: "bot-ada",
      whiteName: "Whiskers",
      blackName: "Ada",
      moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6",
      result: "w",
      ownerUid: "local-player-1",
      created_date: "2026-01-02T12:00:00.000Z",
    },
  ],
  Profile: [
    { id: "p-1", uid: "local-player-1", username: "Whiskers", board: "brown", piece: "white", created_date: "2026-01-01T00:00:00.000Z" },
  ],
};

function ensureSeed(entity) {
  let items = readList(entity);
  if (items === null) {
    items = SEED_DATA[entity] ? [...SEED_DATA[entity]] : [];
    writeList(entity, items);
  }
  return items;
}

function sortItems(items, sortField) {
  if (!sortField) return items;
  const desc = sortField.startsWith("-");
  const key = desc ? sortField.slice(1) : sortField;
  return [...items].sort((a, b) => {
    const va = a?.[key] ?? "";
    const vb = b?.[key] ?? "";
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
}

function makeId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function createEntityClient(name) {
  return {
    async list(sort, limit = 100) {
      const items = sortItems(ensureSeed(name), typeof sort === "string" ? sort : sort?.sort).slice(0, limit);
      return { items, total: items.length };
    },
    async filter(query = {}, opts = {}) {
      const all = ensureSeed(name);
      const matched = all.filter((item) =>
        Object.entries(query).every(([k, v]) => (v === undefined ? true : item[k] === v))
      );
      const sort = typeof opts === "string" ? opts : opts?.sort;
      const limit = typeof opts === "number" ? opts : opts?.limit ?? 100;
      const items = sortItems(matched, sort).slice(0, limit);
      return { items, total: matched.length };
    },
    async get(id) {
      const all = ensureSeed(name);
      return all.find((x) => x.id === id) || null;
    },
    async create(data) {
      const all = ensureSeed(name);
      const now = new Date().toISOString();
      const item = { id: makeId(), created_date: now, updated_date: now, ...data };
      const next = [item, ...all];
      writeList(name, next);
      emit(name, { type: "create", id: item.id, data: item });
      return item;
    },
    async bulkCreate(rows) {
      const all = ensureSeed(name);
      const now = new Date().toISOString();
      const created = rows.map((data) => ({ id: makeId(), created_date: now, updated_date: now, ...data }));
      writeList(name, [...created, ...all]);
      for (const item of created) {
        emit(name, { type: "create", id: item.id, data: item });
      }
      return created;
    },
    async update(id, patch) {
      const all = ensureSeed(name);
      let updated = null;
      const next = all.map((item) => {
        if (item.id !== id) return item;
        updated = { ...item, ...patch, updated_date: new Date().toISOString() };
        return updated;
      });
      if (!updated) return null;
      writeList(name, next);
      emit(name, { type: "update", id, data: updated });
      return updated;
    },
    async delete(id) {
      const all = ensureSeed(name);
      const next = all.filter((item) => item.id !== id);
      writeList(name, next);
      emit(name, { type: "delete", id });
      return { success: true };
    },
    subscribe(cb) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(cb);
      const onStorage = (e) => {
        if (e.key === PREFIX + name) {
          cb({ type: "sync", id: null, data: {} });
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }
      return () => {
        listeners.get(name)?.delete(cb);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
  };
}

const entityCache = new Map();
const entities = new Proxy(
  {},
  {
    get(_target, prop) {
      const key = String(prop);
      if (!entityCache.has(key)) entityCache.set(key, createEntityClient(key));
      return entityCache.get(key);
    },
  }
);

function getStoredUser() {
  if (!hasStorage()) return DEFAULT_USER;
  const raw = window.localStorage.getItem(AUTH_KEY);
  if (raw === "null") return null;
  if (!raw) {
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(DEFAULT_USER));
    return DEFAULT_USER;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USER;
  }
}

const auth = {
  hasToken() {
    return !!getStoredUser();
  },
  async me() {
    return getStoredUser();
  },
  async login({ email, name } = {}) {
    const user = {
      ...DEFAULT_USER,
      email: email || DEFAULT_USER.email,
      name: name || (email ? email.split("@")[0] : DEFAULT_USER.name),
      full_name: name || (email ? email.split("@")[0] : DEFAULT_USER.name),
    };
    if (hasStorage()) window.localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },
  async logout() {
    if (hasStorage()) window.localStorage.setItem(AUTH_KEY, "null");
  },
  redirectToLogin(returnTo) {
    if (typeof window !== "undefined") {
      const target = returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login";
      window.location.assign(target);
    }
  },
};

const integrations = {
  Core: {
    async InvokeLLM() {
      return { output: "Offline mode active." };
    },
    async SendEmail() {
      return { ok: true };
    },
    async UploadFile() {
      return { file_url: "" };
    },
  },
};

export const api = { entities, auth, integrations };
export default api;
