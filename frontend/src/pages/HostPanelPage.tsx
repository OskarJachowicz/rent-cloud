import { useEffect, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiEdit3, FiMapPin, FiTrash2, FiX } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import {
    confirmBooking,
    getPropertyBookings,
    getPropertyReservations,
    rejectBooking,
    type BookingCalendarDto,
    type BookingDto,
} from '../features/bookings/services/bookingApi';
import { deleteProperty, getHostProperties, getPropertyImages } from '../features/properties/services/propertyApi';
import type { PropertyDto, PropertyImageDto } from '../features/properties/types';
import styles from './HostPanelPage.module.css';

const fallbackImage =
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85';

type HostSection = 'dashboard' | 'offers' | 'reservations' | 'messages';

const hostSections: Array<{ id: HostSection; label: string; title: string; description: string }> = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        title: 'Dashboard',
        description: 'Najwazniejsze statystyki Twoich ofert i rezerwacji.',
    },
    {
        id: 'offers',
        label: 'Moje oferty',
        title: 'Moje oferty',
        description: 'Lista ofert gospodarza zostanie dodana w kolejnym kroku.',
    },
    {
        id: 'reservations',
        label: 'Rezerwacje',
        title: 'Rezerwacje',
        description: 'Akceptuj lub odrzucaj rezerwacje przeslane przez uzytkownikow.',
    },
    {
        id: 'messages',
        label: 'Wiadomosci',
        title: 'Wiadomosci',
        description: 'Wiadomosci od gosci zostana dodane w kolejnym kroku.',
    },
];

export default function HostPanelPage() {
    const location = useLocation();
    const initialSection = getInitialSection(location.state);
    const [activeSection, setActiveSection] = useState<HostSection>(initialSection);
    const [properties, setProperties] = useState<PropertyDto[]>([]);
    const [propertyImagesById, setPropertyImagesById] = useState<Record<number, PropertyImageDto[]>>({});
    const [bookingsByPropertyId, setBookingsByPropertyId] = useState<Record<number, BookingDto[]>>({});
    const [isLoadingProperties, setIsLoadingProperties] = useState(true);
    const [propertiesError, setPropertiesError] = useState<string | null>(null);
    const selectedSection = hostSections.find((section) => section.id === activeSection) ?? hostSections[0];

    function updateBooking(updatedBooking: BookingDto) {
        setBookingsByPropertyId((currentBookings) => ({
            ...currentBookings,
            [updatedBooking.propertyId]: (currentBookings[updatedBooking.propertyId] ?? []).map((booking) =>
                booking.id === updatedBooking.id ? updatedBooking : booking,
            ),
        }));
    }

    useEffect(() => {
        let isMounted = true;

        async function loadProperties() {
            try {
                setIsLoadingProperties(true);
                setPropertiesError(null);
                const hostProperties = await getHostProperties();
                const [imagesEntries, bookingsEntries] = await Promise.all([
                    Promise.all(
                        hostProperties.map(async (property) => {
                            try {
                                return [property.id, await getPropertyImages(property.id)] as const;
                            } catch {
                                return [property.id, []] as const;
                            }
                        }),
                    ),
                    Promise.all(
                        hostProperties.map(async (property) => {
                            try {
                                return [property.id, await getPropertyReservations(property.id)] as const;
                            } catch {
                                return [property.id, []] as const;
                            }
                        }),
                    ),
                ]);

                if (isMounted) {
                    setProperties(hostProperties);
                    setPropertyImagesById(Object.fromEntries(imagesEntries));
                    setBookingsByPropertyId(Object.fromEntries(bookingsEntries));
                }
            } catch {
                if (isMounted) {
                    setPropertiesError('Nie udalo sie pobrac Twoich ofert.');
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

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.hostPanel} aria-labelledby="host-panel-title">
                <aside className={styles.sidebar} aria-label="Nawigacja panelu gospodarza">
                    <h1 id="host-panel-title">Panel Gospodarza</h1>
                    {hostSections.map((section) => (
                        <button
                            className={activeSection === section.id ? styles.activeNavItem : styles.navItem}
                            type="button"
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                        >
                            {section.label}
                        </button>
                    ))}
                </aside>

                <section className={styles.content}>
                    <div className={styles.panelSection}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <h2>{selectedSection.title}</h2>
                                {activeSection !== 'offers' ? <p>{selectedSection.description}</p> : null}
                            </div>
                            {activeSection === 'offers' ? (
                                <Link className={styles.addOfferButton} to="/host/properties/new">
                                    Dodaj ofertę
                                </Link>
                            ) : null}
                        </div>
                        {activeSection === 'offers' ? (
                            <HostOffersSection
                                error={propertiesError}
                                imagesByPropertyId={propertyImagesById}
                                isLoading={isLoadingProperties}
                                onDeleteProperty={(propertyId) => {
                                    setProperties((currentProperties) =>
                                        currentProperties.filter((property) => property.id !== propertyId),
                                    );
                                    setPropertyImagesById((currentImages) => removeRecordEntry(currentImages, propertyId));
                                    setBookingsByPropertyId((currentBookings) => removeRecordEntry(currentBookings, propertyId));
                                }}
                                properties={properties}
                            />
                        ) : null}
                        {activeSection === 'dashboard' ? (
                            <HostDashboardSection
                                bookingsByPropertyId={bookingsByPropertyId}
                                error={propertiesError}
                                isLoading={isLoadingProperties}
                                properties={properties}
                            />
                        ) : null}
                        {activeSection === 'reservations' ? (
                            <HostReservationsSection
                                bookingsByPropertyId={bookingsByPropertyId}
                                error={propertiesError}
                                isLoading={isLoadingProperties}
                                onBookingUpdate={updateBooking}
                                properties={properties}
                            />
                        ) : null}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}

function getInitialSection(state: unknown): HostSection {
    if (
        state &&
        typeof state === 'object' &&
        'activeSection' in state &&
        ((state as { activeSection?: unknown }).activeSection === 'offers' ||
            (state as { activeSection?: unknown }).activeSection === 'reservations')
    ) {
        return (state as { activeSection: HostSection }).activeSection;
    }

    return 'dashboard';
}

type HostDashboardSectionProps = {
    properties: PropertyDto[];
    bookingsByPropertyId: Record<number, BookingDto[]>;
    isLoading: boolean;
    error: string | null;
};

function HostDashboardSection({ properties, bookingsByPropertyId, isLoading, error }: HostDashboardSectionProps) {
    if (isLoading) {
        return <p className={styles.statusMessage}>Ladowanie dashboardu...</p>;
    }

    if (error) {
        return <p className={styles.errorMessage}>{error}</p>;
    }

    const bookings = Object.values(bookingsByPropertyId).flat();
    const activeBookingsCount = bookings.filter(isActiveOrPlannedBooking).length;
    const revenue = bookings
        .filter((booking) => booking.status === 'CONFIRMED' || booking.status === 'COMPLETED')
        .reduce((sum, booking) => sum + parseMoney(booking.totalPrice), 0);
    const ratedProperties = properties.filter(
        (property) => typeof property.averageRating === 'number' && property.averageRating > 0,
    );
    const averageRating =
        ratedProperties.length > 0
            ? ratedProperties.reduce((sum, property) => sum + (property.averageRating ?? 0), 0) / ratedProperties.length
            : null;

    return (
        <div className={styles.dashboardGrid}>
            <DashboardMetric label="Liczba ogloszen" value={properties.length.toString()} />
            <DashboardMetric label="Aktywne rezerwacje" value={activeBookingsCount.toString()} />
            <DashboardMetric label="Przychod" value={formatCurrency(revenue)} />
            <DashboardMetric label="Srednia ocena" value={averageRating === null ? 'Brak ocen' : averageRating.toFixed(2)} />
        </div>
    );
}

type DashboardMetricProps = {
    label: string;
    value: string;
};

function DashboardMetric({ label, value }: DashboardMetricProps) {
    return (
        <article className={styles.dashboardMetric}>
            <span>{label}</span>
            <strong>{value}</strong>
        </article>
    );
}

type HostReservationsSectionProps = {
    properties: PropertyDto[];
    bookingsByPropertyId: Record<number, BookingDto[]>;
    isLoading: boolean;
    error: string | null;
    onBookingUpdate: (booking: BookingDto) => void;
};

function HostReservationsSection({
    properties,
    bookingsByPropertyId,
    isLoading,
    error,
    onBookingUpdate,
}: HostReservationsSectionProps) {
    const [actionBookingId, setActionBookingId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const propertyById = new Map(properties.map((property) => [property.id, property]));
    const bookings = Object.values(bookingsByPropertyId)
        .flat()
        .sort((first, second) => first.startDate.localeCompare(second.startDate));

    async function handleBookingAction(booking: BookingDto, action: 'confirm' | 'reject') {
        try {
            setActionError(null);
            setActionBookingId(booking.id);
            const updatedBooking = action === 'confirm'
                ? await confirmBooking(booking.id)
                : await rejectBooking(booking.id);

            onBookingUpdate(updatedBooking);
        } catch (caughtError) {
            setActionError(
                getRequestErrorMessage(
                    caughtError,
                    action === 'confirm'
                        ? 'Nie udalo sie zaakceptowac rezerwacji.'
                        : 'Nie udalo sie odrzucic rezerwacji.',
                ),
            );
        } finally {
            setActionBookingId(null);
        }
    }

    if (isLoading) {
        return <p className={styles.statusMessage}>Ladowanie rezerwacji...</p>;
    }

    if (error) {
        return <p className={styles.errorMessage}>{error}</p>;
    }

    if (bookings.length === 0) {
        return <p className={styles.statusMessage}>Brak rezerwacji dla Twoich ofert.</p>;
    }

    return (
        <>
            {actionError ? <p className={styles.errorMessage}>{actionError}</p> : null}
            <div className={styles.reservationsList}>
                {bookings.map((booking) => {
                    const property = propertyById.get(booking.propertyId);
                    const statusMeta = getBookingStatusMeta(booking.status);
                    const isPending = booking.status === 'PENDING';
                    const isActionLoading = actionBookingId === booking.id;

                    return (
                        <article className={styles.reservationCard} key={booking.id}>
                            <div>
                                <span className={styles.reservationEyebrow}>Rezerwacja #{booking.id}</span>
                                <h3>{property?.title ?? `Oferta #${booking.propertyId}`}</h3>
                                <p>
                                    Gosc ID {booking.clientId} · {formatDate(booking.startDate)} -{' '}
                                    {formatDate(booking.endDate)}
                                </p>
                            </div>
                            <div className={styles.reservationMeta}>
                                <strong>{formatCurrency(booking.totalPrice)}</strong>
                                <span className={`${styles.bookingStatus} ${statusMeta.className}`}>{statusMeta.label}</span>
                            </div>
                            <div className={styles.reservationActions}>
                                <button
                                    className={styles.acceptBookingButton}
                                    type="button"
                                    disabled={!isPending || isActionLoading}
                                    onClick={() => handleBookingAction(booking, 'confirm')}
                                >
                                    Akceptuj
                                </button>
                                <button
                                    className={styles.rejectBookingButton}
                                    type="button"
                                    disabled={!isPending || isActionLoading}
                                    onClick={() => handleBookingAction(booking, 'reject')}
                                >
                                    Odrzuc
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>
        </>
    );
}

type HostOffersSectionProps = {
    properties: PropertyDto[];
    imagesByPropertyId: Record<number, PropertyImageDto[]>;
    isLoading: boolean;
    error: string | null;
    onDeleteProperty: (propertyId: number) => void;
};

function HostOffersSection({ properties, imagesByPropertyId, isLoading, error, onDeleteProperty }: HostOffersSectionProps) {
    const [calendarProperty, setCalendarProperty] = useState<PropertyDto | null>(null);
    const [calendarBookings, setCalendarBookings] = useState<BookingCalendarDto[]>([]);
    const [isCalendarLoading, setIsCalendarLoading] = useState(false);
    const [calendarError, setCalendarError] = useState<string | null>(null);
    const [deletingPropertyId, setDeletingPropertyId] = useState<number | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    async function openCalendar(property: PropertyDto) {
        setCalendarProperty(property);
        setCalendarBookings([]);
        setCalendarError(null);
        setIsCalendarLoading(true);

        try {
            const bookings = await getPropertyBookings(property.id);
            setCalendarBookings(bookings);
        } catch {
            setCalendarError('Nie udalo sie pobrac terminow wynajecia.');
        } finally {
            setIsCalendarLoading(false);
        }
    }

    function closeCalendar() {
        setCalendarProperty(null);
        setCalendarBookings([]);
        setCalendarError(null);
    }

    async function handleDeleteProperty(property: PropertyDto) {
        const shouldDelete = window.confirm(`Czy na pewno chcesz usunac ogloszenie "${property.title}"?`);

        if (!shouldDelete) {
            return;
        }

        try {
            setDeleteError(null);
            setDeletingPropertyId(property.id);
            await deleteProperty(property.id);
            onDeleteProperty(property.id);
        } catch (caughtError) {
            setDeleteError(getRequestErrorMessage(caughtError, 'Nie udalo sie usunac ogloszenia.'));
        } finally {
            setDeletingPropertyId(null);
        }
    }

    if (isLoading) {
        return <p className={styles.statusMessage}>Ladowanie ofert...</p>;
    }

    if (error) {
        return <p className={styles.errorMessage}>{error}</p>;
    }

    if (properties.length === 0) {
        return <p className={styles.statusMessage}>Nie masz jeszcze zadnych ofert.</p>;
    }

    return (
        <>
            {deleteError ? <p className={styles.errorMessage}>{deleteError}</p> : null}
            <div className={styles.offersGrid}>
                {properties.map((property) => (
                    <OfferCard
                        isDeleting={deletingPropertyId === property.id}
                        images={imagesByPropertyId[property.id] ?? []}
                        key={property.id}
                        onDelete={handleDeleteProperty}
                        onOpenCalendar={openCalendar}
                        property={property}
                    />
                ))}
            </div>
            {calendarProperty ? (
                <BookingsCalendarModal
                    bookings={calendarBookings}
                    error={calendarError}
                    isLoading={isCalendarLoading}
                    onClose={closeCalendar}
                    property={calendarProperty}
                />
            ) : null}
        </>
    );
}

type OfferCardProps = {
    property: PropertyDto;
    images: PropertyImageDto[];
    onOpenCalendar: (property: PropertyDto) => void;
    onDelete: (property: PropertyDto) => void;
    isDeleting: boolean;
};

function OfferCard({ property, images, onOpenCalendar, onDelete, isDeleting }: OfferCardProps) {
    const mainImage = getMainImageUrl(images);

    return (
        <article className={styles.offerCard}>
            <div className={styles.offerImageWrap}>
                <img src={mainImage ?? fallbackImage} alt={property.title} loading="lazy" />
                <span
                    className={`${styles.offerStatusBadge} ${
                        property.isAvailable ? styles.availableStatus : styles.unavailableStatus
                    }`}
                >
                    {property.isAvailable ? 'Aktywna' : 'Nieaktywna'}
                </span>
            </div>

            <div className={styles.offerCardBody}>
                <div className={styles.offerTitleRow}>
                    <h3>{property.title}</h3>
                    <strong>{formatCurrency(property.pricePerNight)}</strong>
                </div>

                <p className={styles.offerLocation}>
                    <FiMapPin aria-hidden="true" />
                    {property.city}
                </p>

                <div className={styles.offerDetailsBox}>
                    <div>
                        <span>Goscie</span>
                        <strong>{property.maxGuests}</strong>
                    </div>
                    <div>
                        <span>Pokoje</span>
                        <strong>{property.numOfBedrooms}</strong>
                    </div>
                </div>

                <div className={styles.offerActions}>
                    <Link className={styles.offerDetailsLink} to={`/properties/${property.id}`}>
                        Szczegoly
                    </Link>
                    <button
                        className={styles.offerCalendarButton}
                        type="button"
                        onClick={() => onOpenCalendar(property)}
                        aria-label={`Pokaz kalendarz wynajecia: ${property.title}`}
                    >
                        <FiCalendar aria-hidden="true" />
                        Kalendarz
                    </button>
                    <Link
                        className={styles.offerEditButton}
                        to={`/host/properties/${property.id}/edit`}
                        aria-label={`Edytuj ${property.title}`}
                    >
                        <FiEdit3 aria-hidden="true" />
                    </Link>
                    <button
                        className={styles.offerDeleteButton}
                        type="button"
                        onClick={() => onDelete(property)}
                        disabled={isDeleting}
                        aria-label={`Usun ${property.title}`}
                    >
                        <FiTrash2 aria-hidden="true" />
                    </button>
                </div>
            </div>
        </article>
    );
}

type BookingsCalendarModalProps = {
    property: PropertyDto;
    bookings: BookingCalendarDto[];
    isLoading: boolean;
    error: string | null;
    onClose: () => void;
};

function BookingsCalendarModal({ property, bookings, isLoading, error, onClose }: BookingsCalendarModalProps) {
    const initialMonth = getInitialCalendarMonth(bookings);
    const [visibleMonth, setVisibleMonth] = useState(initialMonth);
    const bookedDates = getBookedDateSet(bookings);
    const visibleDays = getCalendarDays(visibleMonth);
    const monthLabel = new Intl.DateTimeFormat('pl-PL', {
        month: 'long',
        year: 'numeric',
    }).format(visibleMonth);

    useEffect(() => {
        setVisibleMonth(getInitialCalendarMonth(bookings));
    }, [bookings]);

    function moveMonth(monthOffset: number) {
        setVisibleMonth((currentMonth) => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + monthOffset, 1));
    }

    return (
        <div className={styles.modalBackdrop} role="presentation" onClick={onClose}>
            <section
                className={styles.calendarModal}
                aria-labelledby="booking-calendar-title"
                role="dialog"
                aria-modal="true"
                onClick={(event) => event.stopPropagation()}
            >
                <div className={styles.calendarHeader}>
                    <div>
                        <h3 id="booking-calendar-title">Kalendarz wynajecia</h3>
                        <p>{property.title}</p>
                    </div>
                    <button className={styles.closeModalButton} type="button" onClick={onClose} aria-label="Zamknij kalendarz">
                        <FiX aria-hidden="true" />
                    </button>
                </div>

                {isLoading ? <p className={styles.statusMessage}>Ladowanie terminow...</p> : null}
                {error ? <p className={styles.errorMessage}>{error}</p> : null}

                {!isLoading && !error ? (
                    <>
                        <div className={styles.calendarToolbar}>
                            <button type="button" onClick={() => moveMonth(-1)} aria-label="Poprzedni miesiac">
                                <FiChevronLeft aria-hidden="true" />
                            </button>
                            <strong>{capitalize(monthLabel)}</strong>
                            <button type="button" onClick={() => moveMonth(1)} aria-label="Nastepny miesiac">
                                <FiChevronRight aria-hidden="true" />
                            </button>
                        </div>

                        <div className={styles.calendarGrid} aria-label={`Terminy wynajecia: ${monthLabel}`}>
                            {['Pn', 'Wt', 'Sr', 'Cz', 'Pt', 'So', 'Nd'].map((dayName) => (
                                <span className={styles.weekday} key={dayName}>
                                    {dayName}
                                </span>
                            ))}
                            {visibleDays.map((day) => {
                                const dateKey = toDateKey(day.date);
                                const isBooked = bookedDates.has(dateKey);

                                return (
                                    <span
                                        className={`${styles.calendarDay} ${
                                            day.isCurrentMonth ? styles.currentMonthDay : styles.otherMonthDay
                                        } ${isBooked ? styles.bookedDay : ''}`}
                                        key={dateKey}
                                        title={isBooked ? 'Termin wynajety lub zaplanowany' : undefined}
                                    >
                                        {day.date.getDate()}
                                    </span>
                                );
                            })}
                        </div>

                        <div className={styles.calendarLegend}>
                            <span aria-hidden="true" />
                            <p>Termin wynajety lub zaplanowany</p>
                        </div>

                        {bookedDates.size === 0 ? (
                            <p className={styles.statusMessage}>Brak wynajetych lub zaplanowanych terminow.</p>
                        ) : null}
                    </>
                ) : null}
            </section>
        </div>
    );
}

function getMainImageUrl(images: PropertyImageDto[]) {
    return images.find((image) => image.isMain)?.imageUrl ?? images[0]?.imageUrl ?? null;
}

function removeRecordEntry<T>(record: Record<number, T>, keyToRemove: number) {
    const nextRecord = { ...record };
    delete nextRecord[keyToRemove];

    return nextRecord;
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

    if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        typeof error.response.data === 'string'
    ) {
        return error.response.data;
    }

    return fallbackMessage;
}

function formatCurrency(value: number | string) {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: 0,
    }).format(parseMoney(value));
}

function parseMoney(value: number | string) {
    const parsedValue = typeof value === 'number' ? value : Number.parseFloat(value);

    return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(parseDateKey(value));
}

function getBookingStatusMeta(status: string) {
    switch (status) {
        case 'CONFIRMED':
            return { label: 'Zaakceptowana', className: styles.confirmedStatus };
        case 'CANCELLED':
            return { label: 'Odrzucona', className: styles.cancelledStatus };
        case 'COMPLETED':
            return { label: 'Zakonczona', className: styles.completedStatus };
        case 'PENDING':
        default:
            return { label: 'Oczekuje', className: styles.pendingStatus };
    }
}

function getInitialCalendarMonth(bookings: BookingCalendarDto[]) {
    const firstActiveBooking = bookings
        .filter(isActiveOrPlannedBooking)
        .sort((first, second) => first.startDate.localeCompare(second.startDate))[0];

    if (firstActiveBooking) {
        const startDate = parseDateKey(firstActiveBooking.startDate);
        return new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    }

    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
}

function getBookedDateSet(bookings: BookingCalendarDto[]) {
    const bookedDates = new Set<string>();

    bookings.filter(isActiveOrPlannedBooking).forEach((booking) => {
        const currentDate = parseDateKey(booking.startDate);
        const endDate = parseDateKey(booking.endDate);

        while (currentDate < endDate) {
            bookedDates.add(toDateKey(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }
    });

    return bookedDates;
}

function isActiveOrPlannedBooking(booking: { status: string }) {
    return booking.status === 'CONFIRMED';
}

function getCalendarDays(month: Date) {
    const firstDayOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const startDate = new Date(firstDayOfMonth);
    const mondayBasedDay = (firstDayOfMonth.getDay() + 6) % 7;
    startDate.setDate(firstDayOfMonth.getDate() - mondayBasedDay);

    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + index);

        return {
            date,
            isCurrentMonth: date.getMonth() === month.getMonth(),
        };
    });
}

function parseDateKey(value: string) {
    return new Date(`${value}T00:00:00`);
}

function toDateKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function capitalize(value: string) {
    return value.charAt(0).toLocaleUpperCase('pl-PL') + value.slice(1);
}
