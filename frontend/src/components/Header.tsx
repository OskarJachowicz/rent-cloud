import { useEffect, useState } from 'react';
import { FiBell, FiCheck, FiUser } from 'react-icons/fi';
import { Link, NavLink } from 'react-router-dom';

import { userApi } from '../features/user/services/userApi';
import type { HostRoleRequest, UserProfile } from '../features/user/types';
import { AUTH_TOKEN_CHANGE_EVENT, clearJwtToken, getJwtToken } from '../lib/authToken';
import styles from './Header.module.css';

type HeaderProps = {
    mode?: 'login' | 'register';
    variant?: 'app' | 'auth';
};

function Header({ mode, variant = 'auth' }: HeaderProps) {
    const isApp = variant === 'app';
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getJwtToken()));
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [hostRoleRequests, setHostRoleRequests] = useState<HostRoleRequest[]>([]);
    const [hostRoleActionMessage, setHostRoleActionMessage] = useState<string | null>(null);
    const [hostRoleActionError, setHostRoleActionError] = useState<string | null>(null);
    const [isSendingHostRoleRequest, setIsSendingHostRoleRequest] = useState(false);
    const [dismissedHostRoleNotificationIds, setDismissedHostRoleNotificationIds] = useState<number[]>([]);

    useEffect(() => {
        const syncAuthState = () => {
            const hasToken = Boolean(getJwtToken());

            setIsAuthenticated(hasToken);

            if (!hasToken) {
                setCurrentUser(null);
                setHostRoleRequests([]);
                setDismissedHostRoleNotificationIds([]);
            }
        };

        window.addEventListener('storage', syncAuthState);
        window.addEventListener(AUTH_TOKEN_CHANGE_EVENT, syncAuthState);

        return () => {
            window.removeEventListener('storage', syncAuthState);
            window.removeEventListener(AUTH_TOKEN_CHANGE_EVENT, syncAuthState);
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function loadCurrentUser() {
            if (!isAuthenticated) {
                setCurrentUser(null);
                return;
            }

            try {
                const user = await userApi.getCurrentUser();

                if (isMounted) {
                    setCurrentUser(user);
                    setDismissedHostRoleNotificationIds(getDismissedHostRoleNotificationIds(user.id));
                }
            } catch {
                if (isMounted) {
                    setCurrentUser(null);
                    setDismissedHostRoleNotificationIds([]);
                }
            }
        }

        void loadCurrentUser();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    async function refreshHostRoleRequests() {
        if (!isAuthenticated) {
            setHostRoleRequests([]);
            return;
        }

        const requests = await userApi.getHostRoleRequests();

        setHostRoleRequests(requests);

        if (requests.some((request) => request.status === 'APPROVED')) {
            setCurrentUser((user) => (user?.role === 'CLIENT' ? { ...user, role: 'HOST' } : user));
        }
    }

    useEffect(() => {
        let isMounted = true;

        async function loadHostRoleRequests() {
            try {
                await refreshHostRoleRequests();
            } catch {
                if (isMounted) {
                    setHostRoleRequests([]);
                }
            }
        }

        void loadHostRoleRequests();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    const handleLogout = () => {
        clearJwtToken();
        setIsAuthenticated(false);
        setCurrentUser(null);
        setHostRoleRequests([]);
        setDismissedHostRoleNotificationIds([]);
        setIsProfileMenuOpen(false);
        setIsNotificationsOpen(false);
        window.location.assign('/');
    };

    const visibleHostRoleRequests = hostRoleRequests.filter(
        (request) => !dismissedHostRoleNotificationIds.includes(request.id),
    );
    const pendingHostRoleRequest = hostRoleRequests.find((request) => request.status === 'PENDING');
    const visiblePendingHostRoleRequest = visibleHostRoleRequests.find((request) => request.status === 'PENDING');
    const reviewedHostRoleRequests = visibleHostRoleRequests.filter((request) => request.status !== 'PENDING');
    const hasApprovedHostRoleRequest = hostRoleRequests.some((request) => request.status === 'APPROVED');

    const dismissHostRoleNotification = (requestId: number) => {
        if (!currentUser) {
            return;
        }

        setDismissedHostRoleNotificationIds((currentIds) => {
            const nextIds = currentIds.includes(requestId) ? currentIds : [...currentIds, requestId];

            localStorage.setItem(getDismissedHostRoleNotificationStorageKey(currentUser.id), JSON.stringify(nextIds));

            return nextIds;
        });
    };

    const handleNotificationsToggle = () => {
        setIsNotificationsOpen((isOpen) => {
            const shouldOpen = !isOpen;

            if (shouldOpen) {
                void refreshHostRoleRequests().catch(() => setHostRoleRequests([]));
            }

            return shouldOpen;
        });
        setIsProfileMenuOpen(false);
    };

    const handleHostRoleRequest = async () => {
        try {
            setIsSendingHostRoleRequest(true);
            setHostRoleActionError(null);
            setHostRoleActionMessage(null);
            const request = await userApi.requestHostRole();

            setHostRoleRequests((currentRequests) => [
                request,
                ...currentRequests.filter((currentRequest) => currentRequest.id !== request.id),
            ]);
            setHostRoleActionMessage('Prosba o zmiane roli zostala wyslana do administratora.');
            setIsProfileMenuOpen(false);
            setIsNotificationsOpen(true);
        } catch {
            setHostRoleActionError('Nie udalo sie wyslac prosby o zmiane roli.');
            setIsNotificationsOpen(true);
        } finally {
            setIsSendingHostRoleRequest(false);
        }
    };

    return (
        <header className={`${styles.header} ${isApp ? styles.appHeader : ''}`}>
            <Link className={styles.brand} to="/">
                RentCloud
            </Link>

            {isApp ? (
                <>
                    <nav className={styles.mainNav} aria-label="Główna nawigacja">
                        <NavLink to="/" className={({ isActive }) => (isActive ? styles.activeNavLink : styles.navLink)}>
                            Odkrywaj
                        </NavLink>
                        <NavLink
                            to="/favorites"
                            className={({ isActive }) => (isActive ? styles.activeNavLink : styles.navLink)}
                        >
                            Ulubione
                        </NavLink>
                        <NavLink
                            to="/reservations"
                            className={({ isActive }) => (isActive ? styles.activeNavLink : styles.navLink)}
                        >
                            Rezerwacje
                        </NavLink>
                    </nav>

                    <div className={styles.appActions}>
                        {isAuthenticated ? (
                            <>
                                <div className={styles.notificationsMenu}>
                                    <button
                                        className={styles.iconButton}
                                        type="button"
                                        aria-expanded={isNotificationsOpen}
                                        aria-haspopup="menu"
                                        aria-label="Powiadomienia"
                                        onClick={handleNotificationsToggle}
                                    >
                                        <FiBell aria-hidden="true" />
                                        {reviewedHostRoleRequests.length > 0 || visiblePendingHostRoleRequest ? (
                                            <span className={styles.notificationDot} aria-hidden="true" />
                                        ) : null}
                                    </button>
                                    {isNotificationsOpen ? (
                                        <div className={styles.notificationsDropdown} role="menu">
                                            <strong>Powiadomienia</strong>
                                            {hostRoleActionMessage ? (
                                                <p className={styles.notificationSuccess}>{hostRoleActionMessage}</p>
                                            ) : null}
                                            {hostRoleActionError ? (
                                                <p className={styles.notificationError}>{hostRoleActionError}</p>
                                            ) : null}
                                            {visiblePendingHostRoleRequest ? (
                                                <div className={styles.notificationItem} role="menuitem">
                                                    <p>Twoja prosba o role HOST oczekuje na decyzje administratora.</p>
                                                    <button
                                                        type="button"
                                                        aria-label="Usun powiadomienie"
                                                        onClick={() =>
                                                            dismissHostRoleNotification(visiblePendingHostRoleRequest.id)
                                                        }
                                                    >
                                                        <FiCheck aria-hidden="true" />
                                                    </button>
                                                </div>
                                            ) : null}
                                            {reviewedHostRoleRequests.length > 0
                                                ? reviewedHostRoleRequests.map((request) => (
                                                      <div className={styles.notificationItem} key={request.id} role="menuitem">
                                                          <p>
                                                              {request.status === 'APPROVED'
                                                                  ? 'Administrator zaakceptowal Twoja prosbe o role HOST.'
                                                                  : 'Administrator odrzucil Twoja prosbe o role HOST.'}
                                                          </p>
                                                          <button
                                                              type="button"
                                                              aria-label="Usun powiadomienie"
                                                              onClick={() => dismissHostRoleNotification(request.id)}
                                                          >
                                                              <FiCheck aria-hidden="true" />
                                                          </button>
                                                      </div>
                                                  ))
                                                : null}
                                            {!hostRoleActionMessage &&
                                            !hostRoleActionError &&
                                            !visiblePendingHostRoleRequest &&
                                            reviewedHostRoleRequests.length === 0 ? (
                                                <p>Brak nowych powiadomien.</p>
                                            ) : null}
                                        </div>
                                    ) : null}
                                </div>
                                <div className={styles.profileMenu}>
                                    <button
                                        className={styles.iconButton}
                                        type="button"
                                        aria-expanded={isProfileMenuOpen}
                                        aria-haspopup="menu"
                                        aria-label="Menu profilu"
                                        onClick={() => {
                                            setIsProfileMenuOpen((isOpen) => !isOpen);
                                            setIsNotificationsOpen(false);
                                        }}
                                    >
                                        <FiUser aria-hidden="true" />
                                    </button>
                                    {isProfileMenuOpen ? (
                                        <div className={styles.profileDropdown} role="menu">
                                            <NavLink
                                                to="/messages"
                                                role="menuitem"
                                                onClick={() => setIsProfileMenuOpen(false)}
                                            >
                                                Wiadomości
                                            </NavLink>
                                            <NavLink
                                                to="/settings"
                                                role="menuitem"
                                                onClick={() => setIsProfileMenuOpen(false)}
                                            >
                                                Ustawienia
                                            </NavLink>
                                            {currentUser?.role === 'ADMIN' ? (
                                                <NavLink
                                                    to="/admin"
                                                    role="menuitem"
                                                    onClick={() => setIsProfileMenuOpen(false)}
                                                >
                                                    Panel administratora
                                                </NavLink>
                                            ) : null}
                                            {currentUser?.role === 'HOST' ? (
                                                <NavLink
                                                    to="/host"
                                                    role="menuitem"
                                                    onClick={() => setIsProfileMenuOpen(false)}
                                                >
                                                    Panel Gospodarza
                                                </NavLink>
                                            ) : null}
                                            {currentUser?.role === 'CLIENT' && !hasApprovedHostRoleRequest ? (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    disabled={Boolean(pendingHostRoleRequest) || isSendingHostRoleRequest}
                                                    onClick={() => void handleHostRoleRequest()}
                                                >
                                                    {pendingHostRoleRequest
                                                        ? 'Prosba wyslana'
                                                        : isSendingHostRoleRequest
                                                          ? 'Wysylanie...'
                                                          : 'Zostan Gospodarzem'}
                                                </button>
                                            ) : null}
                                            <button type="button" role="menuitem" onClick={handleLogout}>
                                                Wyloguj się
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            </>
                        ) : (
                            <>
                                <NavLink className={styles.secondaryButton} to="/login">
                                    Zaloguj się
                                </NavLink>
                                <NavLink className={styles.primaryButton} to="/register">
                                    Zarejestruj się
                                </NavLink>
                            </>
                        )}
                    </div>
                </>
            ) : (
                <nav className={styles.actions} aria-label="Nawigacja konta">
                    <NavLink
                        to="/login"
                        className={({ isActive }) =>
                            `${styles.secondaryButton} ${mode === 'login' || isActive ? styles.activeButton : ''}`.trim()
                        }
                        aria-current={mode === 'login' ? 'page' : undefined}
                    >
                        Zaloguj się
                    </NavLink>

                    <NavLink
                        to="/register"
                        className={({ isActive }) =>
                            `${styles.primaryButton} ${mode === 'register' || isActive ? styles.activeButton : ''}`.trim()
                        }
                        aria-current={mode === 'register' ? 'page' : undefined}
                    >
                        Zarejestruj się
                    </NavLink>
                </nav>
            )}
        </header>
    );
}

function getDismissedHostRoleNotificationStorageKey(userId: number) {
    return `dismissedHostRoleNotifications:${userId}`;
}

function getDismissedHostRoleNotificationIds(userId: number) {
    const rawValue = localStorage.getItem(getDismissedHostRoleNotificationStorageKey(userId));

    if (!rawValue) {
        return [];
    }

    try {
        const parsedValue = JSON.parse(rawValue);

        return Array.isArray(parsedValue)
            ? parsedValue.filter((value): value is number => typeof value === 'number')
            : [];
    } catch {
        return [];
    }
}

export default Header;
