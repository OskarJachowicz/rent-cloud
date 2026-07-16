import { useEffect, useMemo, useState, type FormEvent } from 'react';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { adminApi } from '../features/admin/services/adminApi';
import type { PropertyDto } from '../features/properties/types';
import type { HostRoleRequest, UserProfile } from '../features/user/types';
import styles from './AdminPanelPage.module.css';

type AdminSection = 'stats' | 'users' | 'properties' | 'news';

type EditUserForm = {
    name: string;
    email: string;
    role: string;
    isActive: boolean;
};

const userRoles = ['GUEST', 'USER', 'CLIENT', 'HOST', 'ADMIN'];

function AdminPanelPage() {
    const [activeSection, setActiveSection] = useState<AdminSection>('stats');
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);
    const [usersError, setUsersError] = useState<string | null>(null);
    const [hostRoleRequests, setHostRoleRequests] = useState<HostRoleRequest[]>([]);
    const [isLoadingHostRoleRequests, setIsLoadingHostRoleRequests] = useState(true);
    const [hostRoleRequestsError, setHostRoleRequestsError] = useState<string | null>(null);
    const [properties, setProperties] = useState<PropertyDto[]>([]);
    const [isLoadingProperties, setIsLoadingProperties] = useState(true);
    const [propertiesError, setPropertiesError] = useState<string | null>(null);
    const [actionMessage, setActionMessage] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadUsers() {
            try {
                setIsLoadingUsers(true);
                setUsersError(null);
                const fetchedUsers = await adminApi.getUsers();

                if (isMounted) {
                    setUsers(fetchedUsers);
                }
            } catch {
                if (isMounted) {
                    setUsersError('Nie udalo sie pobrac listy uzytkownikow.');
                }
            } finally {
                if (isMounted) {
                    setIsLoadingUsers(false);
                }
            }
        }

        void loadUsers();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function loadProperties() {
            try {
                setIsLoadingProperties(true);
                setPropertiesError(null);
                const fetchedProperties = await adminApi.getProperties();

                if (isMounted) {
                    setProperties(fetchedProperties);
                }
            } catch {
                if (isMounted) {
                    setPropertiesError('Nie udalo sie pobrac listy ogloszen.');
                }
            } finally {
                if (isMounted) {
                    setIsLoadingProperties(false);
                }
            }
        }

        void loadProperties();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function loadHostRoleRequests() {
            try {
                setIsLoadingHostRoleRequests(true);
                setHostRoleRequestsError(null);
                const fetchedRequests = await adminApi.getHostRoleRequests();

                if (isMounted) {
                    setHostRoleRequests(fetchedRequests);
                }
            } catch {
                if (isMounted) {
                    setHostRoleRequestsError('Nie udalo sie pobrac prosb o role gospodarza.');
                }
            } finally {
                if (isMounted) {
                    setIsLoadingHostRoleRequests(false);
                }
            }
        }

        void loadHostRoleRequests();

        return () => {
            isMounted = false;
        };
    }, []);

    async function handleUpdateUser(userId: number, data: EditUserForm) {
        try {
            setActionError(null);
            setActionMessage(null);
            const updatedUser = await adminApi.updateUser(userId, data);

            setUsers((currentUsers) => currentUsers.map((user) => (user.id === userId ? updatedUser : user)));
            setActionMessage('Konto uzytkownika zostalo zaktualizowane.');
        } catch {
            setActionError('Nie udalo sie zaktualizowac konta uzytkownika.');
        }
    }

    async function handleDeleteUser(userId: number) {
        try {
            setActionError(null);
            setActionMessage(null);
            await adminApi.deleteUser(userId);
            setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userId));
            setActionMessage('Konto uzytkownika zostalo usuniete.');
        } catch {
            setActionError('Nie udalo sie usunac konta uzytkownika.');
        }
    }

    async function handleResolveHostRoleRequest(requestId: number, decision: 'approve' | 'reject') {
        try {
            setActionError(null);
            setActionMessage(null);
            const updatedRequest =
                decision === 'approve'
                    ? await adminApi.approveHostRoleRequest(requestId)
                    : await adminApi.rejectHostRoleRequest(requestId);

            setHostRoleRequests((currentRequests) =>
                currentRequests.map((request) => (request.id === requestId ? updatedRequest : request)),
            );

            if (updatedRequest.status === 'APPROVED') {
                setUsers((currentUsers) =>
                    currentUsers.map((user) =>
                        user.id === updatedRequest.userId ? { ...user, role: 'HOST' } : user,
                    ),
                );
            }

            setActionMessage(
                updatedRequest.status === 'APPROVED'
                    ? 'Prosba o role gospodarza zostala zaakceptowana.'
                    : 'Prosba o role gospodarza zostala odrzucona.',
            );
        } catch {
            setActionError('Nie udalo sie rozpatrzyc prosby o role gospodarza.');
        }
    }

    async function handleUpdatePropertyStatus(property: PropertyDto, isAvailable: boolean) {
        try {
            setActionError(null);
            setActionMessage(null);
            const updatedProperty = await adminApi.updatePropertyStatus(property, isAvailable);

            setProperties((currentProperties) =>
                currentProperties.map((currentProperty) =>
                    currentProperty.id === property.id ? updatedProperty : currentProperty,
                ),
            );
            setActionMessage(isAvailable ? 'Ogloszenie zostalo aktywowane.' : 'Ogloszenie zostalo dezaktywowane.');
        } catch {
            setActionError('Nie udalo sie zmienic statusu ogloszenia.');
        }
    }

    async function handleDeleteProperty(propertyId: number) {
        try {
            setActionError(null);
            setActionMessage(null);
            await adminApi.deleteProperty(propertyId);
            setProperties((currentProperties) =>
                currentProperties.filter((property) => property.id !== propertyId),
            );
            setActionMessage('Ogloszenie zostalo usuniete.');
        } catch (caughtError) {
            setActionError(getRequestErrorMessage(caughtError, 'Nie udalo sie usunac ogloszenia.'));
        }
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.adminPanel} aria-labelledby="admin-panel-title">
                <aside className={styles.sidebar} aria-label="Nawigacja panelu administratora">
                    <h1 id="admin-panel-title">Panel administratora</h1>
                    <button
                        className={activeSection === 'stats' ? styles.activeNavItem : styles.navItem}
                        type="button"
                        onClick={() => setActiveSection('stats')}
                    >
                        Statystyki
                    </button>
                    <button
                        className={activeSection === 'users' ? styles.activeNavItem : styles.navItem}
                        type="button"
                        onClick={() => setActiveSection('users')}
                    >
                        Uzytkownicy
                    </button>
                    <button
                        className={activeSection === 'properties' ? styles.activeNavItem : styles.navItem}
                        type="button"
                        onClick={() => setActiveSection('properties')}
                    >
                        Ogłoszenia
                    </button>
                    <button
                        className={activeSection === 'news' ? styles.activeNavItem : styles.navItem}
                        type="button"
                        onClick={() => setActiveSection('news')}
                    >
                        Aktualnosci
                    </button>
                </aside>

                <section className={styles.content}>
                    {activeSection === 'stats' ? (
                        <StatsSection
                            hostRoleRequests={hostRoleRequests}
                            isLoading={isLoadingUsers || isLoadingProperties || isLoadingHostRoleRequests}
                            properties={properties}
                            users={users}
                        />
                    ) : null}
                    {activeSection === 'users' ? (
                        <UsersSection
                            actionError={actionError}
                            actionMessage={actionMessage}
                            error={usersError}
                            isLoading={isLoadingUsers}
                            onDeleteUser={handleDeleteUser}
                            onUpdateUser={handleUpdateUser}
                            users={users}
                        />
                    ) : null}
                    {activeSection === 'properties' ? (
                        <PropertiesSection
                            actionError={actionError}
                            actionMessage={actionMessage}
                            error={propertiesError}
                            isLoading={isLoadingProperties}
                            onDeleteProperty={handleDeleteProperty}
                            onUpdatePropertyStatus={handleUpdatePropertyStatus}
                            properties={properties}
                            users={users}
                        />
                    ) : null}
                    {activeSection === 'news' ? (
                        <NewsSection
                            actionError={actionError}
                            actionMessage={actionMessage}
                            error={hostRoleRequestsError}
                            isLoading={isLoadingHostRoleRequests}
                            onResolveRequest={handleResolveHostRoleRequest}
                            requests={hostRoleRequests}
                        />
                    ) : null}
                </section>
            </main>
            <Footer />
        </div>
    );
}

type StatsSectionProps = {
    users: UserProfile[];
    properties: PropertyDto[];
    hostRoleRequests: HostRoleRequest[];
    isLoading: boolean;
};

function StatsSection({ users, properties, hostRoleRequests, isLoading }: StatsSectionProps) {
    const hostCount = users.filter((user) => user.role === 'HOST').length;
    const activePropertiesCount = properties.filter((property) => property.isAvailable).length;
    const pendingHostRequestsCount = hostRoleRequests.filter((request) => request.status === 'PENDING').length;

    return (
        <section className={styles.panelSection} aria-labelledby="stats-section-title">
            <div className={styles.sectionHeader}>
                <div>
                    <h2 id="stats-section-title">Statystyki</h2>
                    <p>Podstawowe metryki systemu.</p>
                </div>
            </div>

            {isLoading ? <p className={styles.statusMessage}>Ladowanie statystyk...</p> : null}
            {!isLoading ? (
                <div className={styles.statsGrid}>
                    <StatCard label="Liczba użytkowników" value={users.length.toString()} />
                    <StatCard label="Liczba hostów" value={hostCount.toString()} />
                    <StatCard label="Aktywne oferty" value={activePropertiesCount.toString()} />
                    <StatCard label="Oczekujące wnioski" value={pendingHostRequestsCount.toString()} />
                </div>
            ) : null}
        </section>
    );
}

type StatCardProps = {
    label: string;
    value: string;
};

function StatCard({ label, value }: StatCardProps) {
    return (
        <article className={styles.statCard}>
            <span>{label}</span>
            <strong>{value}</strong>
        </article>
    );
}

type PropertiesSectionProps = {
    properties: PropertyDto[];
    users: UserProfile[];
    isLoading: boolean;
    error: string | null;
    actionMessage: string | null;
    actionError: string | null;
    onUpdatePropertyStatus: (property: PropertyDto, isAvailable: boolean) => Promise<void>;
    onDeleteProperty: (propertyId: number) => Promise<void>;
};

function PropertiesSection({
    properties,
    users,
    isLoading,
    error,
    actionMessage,
    actionError,
    onUpdatePropertyStatus,
    onDeleteProperty,
}: PropertiesSectionProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [updatingPropertyId, setUpdatingPropertyId] = useState<number | null>(null);
    const [deletingPropertyId, setDeletingPropertyId] = useState<number | null>(null);
    const [propertyPendingDelete, setPropertyPendingDelete] = useState<PropertyDto | null>(null);
    const hostNamesById = useMemo(
        () => new Map(users.map((user) => [user.id, user.name])),
        [users],
    );

    const filteredProperties = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLocaleLowerCase('pl-PL');

        if (!normalizedQuery) {
            return properties;
        }

        return properties.filter((property) =>
            [
                property.title,
                property.city,
                property.description ?? '',
                property.hostId.toString(),
                hostNamesById.get(property.hostId) ?? '',
                property.isAvailable ? 'aktywne' : 'nieaktywne',
            ]
                .join(' ')
                .toLocaleLowerCase('pl-PL')
                .includes(normalizedQuery),
        );
    }, [hostNamesById, properties, searchQuery]);

    async function handleStatusChange(property: PropertyDto, isAvailable: boolean) {
        try {
            setUpdatingPropertyId(property.id);
            await onUpdatePropertyStatus(property, isAvailable);
        } finally {
            setUpdatingPropertyId(null);
        }
    }

    async function handleDeleteConfirmed() {
        if (!propertyPendingDelete) {
            return;
        }

        try {
            setDeletingPropertyId(propertyPendingDelete.id);
            await onDeleteProperty(propertyPendingDelete.id);
            setPropertyPendingDelete(null);
        } finally {
            setDeletingPropertyId(null);
        }
    }

    return (
        <section className={styles.panelSection} aria-labelledby="properties-section-title">
            <div className={styles.sectionHeader}>
                <div>
                    <h2 id="properties-section-title">Nieruchomosci</h2>
                    <p>Zarzadzaj ogloszeniami dostepnymi w systemie.</p>
                </div>
                <span>{filteredProperties.length} ogloszen</span>
            </div>

            <label className={styles.searchField}>
                <span>Wyszukaj ogloszenie</span>
                <input
                    type="search"
                    placeholder="Tytul, miasto, opis, host lub status"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                />
            </label>

            {actionMessage ? <p className={styles.successMessage}>{actionMessage}</p> : null}
            {actionError ? <p className={styles.errorMessage}>{actionError}</p> : null}
            {isLoading ? <p className={styles.statusMessage}>Ladowanie ogloszen...</p> : null}
            {error ? <p className={styles.errorMessage}>{error}</p> : null}
            {!isLoading && !error && properties.length === 0 ? (
                <p className={styles.statusMessage}>Brak ogloszen do wyswietlenia.</p>
            ) : null}
            {!isLoading && !error && properties.length > 0 && filteredProperties.length === 0 ? (
                <p className={styles.statusMessage}>Brak ogloszen pasujacych do wyszukiwania.</p>
            ) : null}

            {!isLoading && !error && filteredProperties.length > 0 ? (
                <div className={styles.usersTableWrap}>
                    <table className={styles.usersTable}>
                        <thead>
                            <tr>
                                <th>Tytul</th>
                                <th>Miasto</th>
                                <th>Host ID</th>
                                <th>Host</th>
                                <th>Cena</th>
                                <th>Status</th>
                                <th>Akcje</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProperties.map((property) => (
                                <tr key={property.id}>
                                    <td>{property.title}</td>
                                    <td>{property.city}</td>
                                    <td>{property.hostId}</td>
                                    <td>{hostNamesById.get(property.hostId) ?? 'Nieznany host'}</td>
                                    <td>{formatCurrency(property.pricePerNight)}</td>
                                    <td>
                                        <span className={property.isAvailable ? styles.activeStatus : styles.inactiveStatus}>
                                            {property.isAvailable ? 'Aktywne' : 'Nieaktywne'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.rowActions}>
                                            <button
                                                type="button"
                                                disabled={updatingPropertyId === property.id}
                                                onClick={() => void handleStatusChange(property, !property.isAvailable)}
                                            >
                                                {property.isAvailable ? 'Dezaktywuj' : 'Aktywuj'}
                                            </button>
                                            <button
                                                className={styles.deleteButton}
                                                type="button"
                                                disabled={deletingPropertyId === property.id}
                                                onClick={() => setPropertyPendingDelete(property)}
                                            >
                                                {deletingPropertyId === property.id ? 'Usuwanie...' : 'Usun'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : null}

            {propertyPendingDelete ? (
                <div className={styles.modalBackdrop} role="presentation">
                    <div
                        className={styles.confirmDialog}
                        role="dialog"
                        aria-labelledby="delete-property-title"
                        aria-modal="true"
                    >
                        <h3 id="delete-property-title">Usun ogloszenie</h3>
                        <p>
                            Czy na pewno chcesz usunac ogloszenie <strong>{propertyPendingDelete.title}</strong>?
                        </p>
                        <div className={styles.confirmActions}>
                            <button
                                className={styles.deleteButton}
                                type="button"
                                disabled={deletingPropertyId === propertyPendingDelete.id}
                                onClick={() => void handleDeleteConfirmed()}
                            >
                                {deletingPropertyId === propertyPendingDelete.id ? 'Usuwanie...' : 'Usun ogloszenie'}
                            </button>
                            <button type="button" onClick={() => setPropertyPendingDelete(null)}>
                                Anuluj
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </section>
    );
}

type NewsSectionProps = {
    requests: HostRoleRequest[];
    isLoading: boolean;
    error: string | null;
    actionMessage: string | null;
    actionError: string | null;
    onResolveRequest: (requestId: number, decision: 'approve' | 'reject') => Promise<void>;
};

function NewsSection({
    requests,
    isLoading,
    error,
    actionMessage,
    actionError,
    onResolveRequest,
}: NewsSectionProps) {
    const [resolvingRequestId, setResolvingRequestId] = useState<number | null>(null);
    const pendingRequests = requests.filter((request) => request.status === 'PENDING');

    async function handleResolve(requestId: number, decision: 'approve' | 'reject') {
        try {
            setResolvingRequestId(requestId);
            await onResolveRequest(requestId, decision);
        } finally {
            setResolvingRequestId(null);
        }
    }

    return (
        <section className={styles.panelSection} aria-labelledby="news-section-title">
            <div className={styles.sectionHeader}>
                <div>
                    <h2 id="news-section-title">Aktualnosci</h2>
                    <p>Prosby uzytkownikow o zmiane roli z CLIENT na HOST.</p>
                </div>
                <span>{pendingRequests.length} oczekujacych</span>
            </div>

            {actionMessage ? <p className={styles.successMessage}>{actionMessage}</p> : null}
            {actionError ? <p className={styles.errorMessage}>{actionError}</p> : null}
            {isLoading ? <p className={styles.statusMessage}>Ladowanie aktualnosci...</p> : null}
            {error ? <p className={styles.errorMessage}>{error}</p> : null}
            {!isLoading && !error && requests.length === 0 ? (
                <p className={styles.emptyState}>Brak prosb o role gospodarza.</p>
            ) : null}

            {!isLoading && !error && requests.length > 0 ? (
                <div className={styles.newsList}>
                    {requests.map((request) => (
                        <article className={styles.newsItem} key={request.id}>
                            <div>
                                <h3>Prosba o zmiane roli na HOST</h3>
                                <p>
                                    Uzytkownik <strong>{request.userName}</strong> ({request.userEmail}) chce zmienic
                                    role z CLIENT na HOST.
                                </p>
                                <span className={styles.newsMeta}>
                                    Status: {request.status}
                                    {request.reviewedAt ? `, rozpatrzono: ${formatDate(request.reviewedAt)}` : ''}
                                </span>
                            </div>
                            {request.status === 'PENDING' ? (
                                <div className={styles.rowActions}>
                                    <button
                                        type="button"
                                        disabled={resolvingRequestId === request.id}
                                        onClick={() => void handleResolve(request.id, 'approve')}
                                    >
                                        Akceptuj
                                    </button>
                                    <button
                                        className={styles.deleteButton}
                                        type="button"
                                        disabled={resolvingRequestId === request.id}
                                        onClick={() => void handleResolve(request.id, 'reject')}
                                    >
                                        Odrzuc
                                    </button>
                                </div>
                            ) : null}
                        </article>
                    ))}
                </div>
            ) : null}
        </section>
    );
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat('pl-PL', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(new Date(value));
}

function formatCurrency(value: number | string) {
    const parsedValue = typeof value === 'number' ? value : Number.parseFloat(value);

    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: 0,
    }).format(Number.isFinite(parsedValue) ? parsedValue : 0);
}

function getRequestErrorMessage(error: unknown, fallbackMessage: string) {
    if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        error.response.data &&
        typeof error.response.data === 'object' &&
        'message' in error.response.data &&
        typeof error.response.data.message === 'string'
    ) {
        return error.response.data.message;
    }

    return fallbackMessage;
}

type UsersSectionProps = {
    users: UserProfile[];
    isLoading: boolean;
    error: string | null;
    actionMessage: string | null;
    actionError: string | null;
    onUpdateUser: (userId: number, data: EditUserForm) => Promise<void>;
    onDeleteUser: (userId: number) => Promise<void>;
};

function UsersSection({
    users,
    isLoading,
    error,
    actionMessage,
    actionError,
    onUpdateUser,
    onDeleteUser,
}: UsersSectionProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [editingUserId, setEditingUserId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<EditUserForm>({
        name: '',
        email: '',
        role: 'CLIENT',
        isActive: true,
    });
    const [isSaving, setIsSaving] = useState(false);
    const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
    const [userPendingDelete, setUserPendingDelete] = useState<UserProfile | null>(null);

    const filteredUsers = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLocaleLowerCase('pl-PL');

        if (!normalizedQuery) {
            return users;
        }

        return users.filter((user) =>
            [user.name, user.email, user.role, user.isActive ? 'aktywny' : 'nieaktywny']
                .join(' ')
                .toLocaleLowerCase('pl-PL')
                .includes(normalizedQuery),
        );
    }, [searchQuery, users]);

    function startEditing(user: UserProfile) {
        setEditingUserId(user.id);
        setEditForm({
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
        });
    }

    function cancelEditing() {
        setEditingUserId(null);
    }

    async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (editingUserId === null) {
            return;
        }

        try {
            setIsSaving(true);
            await onUpdateUser(editingUserId, editForm);
            setEditingUserId(null);
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDeleteConfirmed() {
        if (!userPendingDelete) {
            return;
        }

        try {
            setDeletingUserId(userPendingDelete.id);
            await onDeleteUser(userPendingDelete.id);
            setUserPendingDelete(null);
        } finally {
            setDeletingUserId(null);
        }
    }

    return (
        <section className={styles.panelSection} aria-labelledby="users-section-title">
            <div className={styles.sectionHeader}>
                <div>
                    <h2 id="users-section-title">Uzytkownicy</h2>
                    <p>Zarzadzaj kontami uzytkownikow w systemie.</p>
                </div>
                <span>{filteredUsers.length} kont</span>
            </div>

            <label className={styles.searchField}>
                <span>Wyszukaj uzytkownika</span>
                <input
                    type="search"
                    placeholder="Imie, email, rola lub status"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                />
            </label>

            {actionMessage ? <p className={styles.successMessage}>{actionMessage}</p> : null}
            {actionError ? <p className={styles.errorMessage}>{actionError}</p> : null}
            {isLoading ? <p className={styles.statusMessage}>Ladowanie uzytkownikow...</p> : null}
            {error ? <p className={styles.errorMessage}>{error}</p> : null}
            {!isLoading && !error && users.length === 0 ? (
                <p className={styles.statusMessage}>Brak uzytkownikow do wyswietlenia.</p>
            ) : null}
            {!isLoading && !error && users.length > 0 && filteredUsers.length === 0 ? (
                <p className={styles.statusMessage}>Brak uzytkownikow pasujacych do wyszukiwania.</p>
            ) : null}

            {!isLoading && !error && filteredUsers.length > 0 ? (
                <div className={styles.usersTableWrap}>
                    <table className={styles.usersTable}>
                        <thead>
                            <tr>
                                <th>Imie i nazwisko</th>
                                <th>Email</th>
                                <th>Rola</th>
                                <th>Status</th>
                                <th>Akcje</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) =>
                                editingUserId === user.id ? (
                                    <tr key={user.id}>
                                        <td colSpan={5}>
                                            <form className={styles.editForm} onSubmit={handleEditSubmit}>
                                                <label>
                                                    <span>Imie i nazwisko</span>
                                                    <input
                                                        type="text"
                                                        value={editForm.name}
                                                        onChange={(event) =>
                                                            setEditForm((currentForm) => ({
                                                                ...currentForm,
                                                                name: event.target.value,
                                                            }))
                                                        }
                                                        required
                                                    />
                                                </label>
                                                <label>
                                                    <span>Email</span>
                                                    <input
                                                        type="email"
                                                        value={editForm.email}
                                                        onChange={(event) =>
                                                            setEditForm((currentForm) => ({
                                                                ...currentForm,
                                                                email: event.target.value,
                                                            }))
                                                        }
                                                        required
                                                    />
                                                </label>
                                                <label>
                                                    <span>Rola</span>
                                                    <select
                                                        value={editForm.role}
                                                        onChange={(event) =>
                                                            setEditForm((currentForm) => ({
                                                                ...currentForm,
                                                                role: event.target.value,
                                                            }))
                                                        }
                                                    >
                                                        {userRoles.map((role) => (
                                                            <option key={role} value={role}>
                                                                {role}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label>
                                                    <span>Status</span>
                                                    <select
                                                        value={editForm.isActive ? 'active' : 'inactive'}
                                                        onChange={(event) =>
                                                            setEditForm((currentForm) => ({
                                                                ...currentForm,
                                                                isActive: event.target.value === 'active',
                                                            }))
                                                        }
                                                    >
                                                        <option value="active">Aktywny</option>
                                                        <option value="inactive">Nieaktywny</option>
                                                    </select>
                                                </label>
                                                <div className={styles.editActions}>
                                                    <button type="submit" disabled={isSaving}>
                                                        {isSaving ? 'Zapisywanie...' : 'Zapisz'}
                                                    </button>
                                                    <button type="button" onClick={cancelEditing}>
                                                        Anuluj
                                                    </button>
                                                </div>
                                            </form>
                                        </td>
                                    </tr>
                                ) : (
                                    <tr key={user.id}>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className={styles.roleBadge}>{user.role}</span>
                                        </td>
                                        <td>
                                            <span className={user.isActive ? styles.activeStatus : styles.inactiveStatus}>
                                                {user.isActive ? 'Aktywny' : 'Nieaktywny'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.rowActions}>
                                                <button type="button" onClick={() => startEditing(user)}>
                                                    Edytuj
                                                </button>
                                                <button
                                                    className={styles.deleteButton}
                                                    type="button"
                                                    disabled={deletingUserId === user.id}
                                                    onClick={() => setUserPendingDelete(user)}
                                                >
                                                    {deletingUserId === user.id ? 'Usuwanie...' : 'Usun'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ),
                            )}
                        </tbody>
                    </table>
                </div>
            ) : null}

            {userPendingDelete ? (
                <div className={styles.modalBackdrop} role="presentation">
                    <div
                        className={styles.confirmDialog}
                        role="dialog"
                        aria-labelledby="delete-user-title"
                        aria-modal="true"
                    >
                        <h3 id="delete-user-title">Usun konto uzytkownika</h3>
                        <p>
                            Czy na pewno chcesz usunac konto uzytkownika <strong>{userPendingDelete.email}</strong>?
                        </p>
                        <div className={styles.confirmActions}>
                            <button
                                className={styles.deleteButton}
                                type="button"
                                disabled={deletingUserId === userPendingDelete.id}
                                onClick={() => void handleDeleteConfirmed()}
                            >
                                {deletingUserId === userPendingDelete.id ? 'Usuwanie...' : 'Usun konto'}
                            </button>
                            <button type="button" onClick={() => setUserPendingDelete(null)}>
                                Anuluj
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </section>
    );
}

export default AdminPanelPage;
