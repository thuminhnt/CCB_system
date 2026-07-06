const TOKEN_KEY = "ccb.accessToken";
const REFRESH_TOKEN_KEY = "ccb.refreshToken";
const USER_KEY = "ccb.user";
const USER_CHANGED_EVENT = "ccb-auth-user-changed";

export type StoredUser = {
  id: string;
  fullName: string;
  email?: string | null;
  nationalId?: string | null;
  avatarUrl?: string | null;
  mustChangePassword?: boolean;
  verificationStatus?: string;
  roles: string[];
};

let userSnapshot: StoredUser | null = null;

function parseStoredUser(raw: string | null): StoredUser | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

function dispatchUserChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<StoredUser | null>(USER_CHANGED_EVENT, {
        detail: userSnapshot,
      })
    );
  }
}

function commitUserSnapshot(user: StoredUser | null) {
  userSnapshot = user;
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  dispatchUserChanged();
}

function loadUserSnapshotFromStorage() {
  userSnapshot = parseStoredUser(localStorage.getItem(USER_KEY));
}

export function subscribeStoredUser(
  onStoreChange: (user: StoredUser | null) => void
) {
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<StoredUser | null>).detail;
    onStoreChange(detail ?? getStoredUserSnapshot());
  };
  window.addEventListener(USER_CHANGED_EVENT, handler);
  return () => window.removeEventListener(USER_CHANGED_EVENT, handler);
}

export function getStoredUserSnapshot(): StoredUser | null {
  if (
    userSnapshot === null &&
    typeof window !== "undefined" &&
    localStorage.getItem(USER_KEY)
  ) {
    loadUserSnapshotFromStorage();
  }
  return userSnapshot;
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuth(token: string, user: StoredUser, refreshToken?: string) {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
  commitUserSnapshot(user);
}

export function updateAuthTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function getStoredUser(): StoredUser | null {
  return getStoredUserSnapshot();
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("ccb.bookmarks");
  userSnapshot = null;
  dispatchUserChanged();
}

export function isAdmin(): boolean {
  return hasRole("admin");
}

export function isVeteran(): boolean {
  return hasRole("veteran");
}

export function hasRole(role: string): boolean {
  return getStoredUserSnapshot()?.roles.includes(role) ?? false;
}

export function updateStoredUser(patch: Partial<StoredUser>) {
  const token = getAccessToken();
  const current = getStoredUserSnapshot();
  if (!token || !current) return;
  commitUserSnapshot({ ...current, ...patch });
}
