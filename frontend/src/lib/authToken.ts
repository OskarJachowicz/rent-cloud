const JWT_TOKEN_KEY = 'jwtToken';
const LEGACY_AUTH_TOKEN_KEY = 'authToken';
const AUTH_TOKEN_CHANGE_EVENT = 'auth-token-change';

export function getJwtToken() {
    if (typeof window === 'undefined') {
        return null;
    }

    return localStorage.getItem(JWT_TOKEN_KEY) ?? localStorage.getItem(LEGACY_AUTH_TOKEN_KEY);
}

export function setJwtToken(token: string) {
    localStorage.setItem(JWT_TOKEN_KEY, token);
    localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
    window.dispatchEvent(new Event(AUTH_TOKEN_CHANGE_EVENT));
}

export function clearJwtToken() {
    localStorage.removeItem(JWT_TOKEN_KEY);
    localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
    window.dispatchEvent(new Event(AUTH_TOKEN_CHANGE_EVENT));
}

export { AUTH_TOKEN_CHANGE_EVENT };
