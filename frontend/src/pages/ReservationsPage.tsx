import { useEffect, useState, type FormEvent } from 'react';
import { FiMapPin, FiMessageSquare, FiStar, FiX } from 'react-icons/fi';
import { Link, Navigate, useLocation } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import {
    getMyArchivedBookings,
    getMyBookings,
    type ArchivedBookingDto,
    type BookingDto,
} from '../features/bookings/services/bookingApi';
import { getPropertyById } from '../features/properties/services/propertyApi';
import type { PropertyDto } from '../features/properties/types';
import { createReview, getMyReviews } from '../features/reviews/services/reviewApi';
import { getJwtToken } from '../lib/authToken';
import styles from './ReservationsPage.module.css';

const fallbackImage =
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85';

type ReservationTileData = {
    reservationId: number;
    propertyId: number;
    startDate: string;
    endDate: string;
    totalPrice: number | string;
    status: string;
    property: PropertyDto | null;
    imageUrl: string | null;
    propertyTitle: string;
    canReview: boolean;
    isReviewed: boolean;
    bookingId: number | null;
    archivedBookingId: number | null;
};

type ReviewForm = {
    cleanlinessRating: number;
    communicationRating: number;
    locationRating: number;
    valueRating: number;
    comment: string;
};

const initialReviewForm: ReviewForm = {
    cleanlinessRating: 0,
    communicationRating: 0,
    locationRating: 0,
    valueRating: 0,
    comment: '',
};

export default function ReservationsPage() {
    const location = useLocation();
    const [reservations, setReservations] = useState<ReservationTileData[]>([]);
    const [selectedReservation, setSelectedReservation] = useState<ReservationTileData | null>(null);
    const [reviewForm, setReviewForm] = useState<ReviewForm>(initialReviewForm);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [warning, setWarning] = useState<string | null>(null);
    const [reviewError, setReviewError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadReservations() {
            try {
                setIsLoading(true);
                setError(null);
                setWarning(null);

                // Pobieramy rezerwacje ORAZ opinie użytkownika
                const [bookingsResult, archivedBookingsResult, reviewsResult] = await Promise.allSettled([
                    getMyBookings(),
                    getMyArchivedBookings(),
                    getMyReviews(),
                ]);

                if (bookingsResult.status === 'rejected' && archivedBookingsResult.status === 'rejected') {
                    throw new Error('Nie udało się pobrać rezerwacji. Sprawdź połączenie i spróbuj ponownie.');
                }

                const bookings = bookingsResult.status === 'fulfilled' ? bookingsResult.value : [];
                const archivedBookings = archivedBookingsResult.status === 'fulfilled' ? archivedBookingsResult.value : [];
                const myReviews = reviewsResult.status === 'fulfilled' ? reviewsResult.value : [];

                if (isMounted && (bookingsResult.status === 'rejected' || archivedBookingsResult.status === 'rejected')) {
                    setWarning('Nie udało się pobrać wszystkich rezerwacji. Wyświetlam dostępne wyniki.');
                }

                if (isMounted && reviewsResult.status === 'rejected') {
                    setWarning('Nie udało się sprawdzić, które pobyty zostały już ocenione. Przed dodaniem opinii odśwież stronę.');
                }

                // Tworzymy zestaw ID nieruchomości, które użytkownik już ocenił
                const reviewedPropertyIds = new Set(myReviews.map(r => r.propertyId));

                // Mapowanie z uwzględnieniem, czy opinia istnieje
                const rawReservations = [
                    ...bookings.map((booking) => mapActiveBookingToReservation(booking, false)),
                    ...archivedBookings.map((booking) => {
                        const isReviewed = reviewedPropertyIds.has(booking.propertyId);
                        return mapArchivedBookingToReservation(booking, isReviewed);
                    }),
                ];

                const propertyRequests = new Map<number, ReturnType<typeof getPropertyById>>();
                const reservationsWithProperties = await Promise.all(
                    rawReservations.map(async (reservation) => {
                        try {
                            let propertyRequest = propertyRequests.get(reservation.propertyId);
                            if (!propertyRequest) {
                                propertyRequest = getPropertyById(reservation.propertyId);
                                propertyRequests.set(reservation.propertyId, propertyRequest);
                            }

                            const property = await propertyRequest;

                            return {
                                ...reservation,
                                property,
                                imageUrl: property.mainImageUrl,
                                propertyTitle: property.title,
                            };
                        } catch {
                            return reservation;
                        }
                    }),
                );

                if (isMounted) {
                    setReservations(
                        reservationsWithProperties.sort((first, second) => second.startDate.localeCompare(first.startDate)),
                    );
                }
            } catch (caughtError) {
                if (isMounted) {
                    setError(caughtError instanceof Error
                        ? caughtError.message
                        : 'Nie udało się pobrać rezerwacji. Sprawdź połączenie i spróbuj ponownie.');
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        if (getJwtToken()) {
            void loadReservations();
        }

        return () => {
            isMounted = false;
        };
    }, []);

    if (!getJwtToken()) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedReservation || (!selectedReservation.archivedBookingId && !selectedReservation.bookingId)) {
            return;
        }

        const validationMessage = validateReviewForm(reviewForm);
        if (validationMessage) {
            setReviewError(validationMessage);
            return;
        }

        try {
            setIsSubmittingReview(true);
            setReviewError(null);

            await createReview({
                propertyId: selectedReservation.propertyId,
                cleanlinessRating: Math.round(reviewForm.cleanlinessRating),
                communicationRating: Math.round(reviewForm.communicationRating),
                locationRating: Math.round(reviewForm.locationRating),
                valueRating: Math.round(reviewForm.valueRating),
                comment: reviewForm.comment,
            });

            setReservations((currentReservations) =>
                currentReservations.map((reservation) =>
                    reservation.reservationId === selectedReservation.reservationId &&
                    reservation.status === selectedReservation.status
                        ? { ...reservation, isReviewed: true }
                        : reservation,
                ),
            );
            closeReviewModal();
        } catch (caughtError) {
            setReviewError(getRequestErrorMessage(caughtError, 'Nie udało się zapisać opinii.'));
        } finally {
            setIsSubmittingReview(false);
        }
    }

    function openReviewModal(reservation: ReservationTileData) {
        setSelectedReservation(reservation);
        setReviewForm(initialReviewForm);
        setReviewError(null);
    }

    function closeReviewModal() {
        setSelectedReservation(null);
        setReviewForm(initialReviewForm);
        setReviewError(null);
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.reservations} aria-labelledby="reservations-title">
                <div className={styles.header}>
                    <h1 id="reservations-title">Rezerwacje</h1>
                    <p>Zarządzaj swoimi rezerwacjami.</p>
                </div>

                {isLoading ? <p className={styles.statusMessage}>Ładowanie rezerwacji...</p> : null}
                {error ? <p className={styles.errorMessage}>{error}</p> : null}
                {warning ? <p className={styles.errorMessage} role="alert">{warning}</p> : null}
                {!isLoading && !error && reservations.length === 0 ? (
                    <p className={styles.statusMessage}>Nie masz jeszcze żadnych rezerwacji.</p>
                ) : null}

                {!isLoading && !error && reservations.length > 0 ? (
                    <section className={styles.grid} aria-label="Lista rezerwacji">
                        {reservations.map((reservation) => (
                            <ReservationCard
                                key={`${reservation.status}-${reservation.reservationId}`}
                                reservation={reservation}
                                onReview={openReviewModal}
                            />
                        ))}
                    </section>
                ) : null}
            </main>
            {selectedReservation ? (
                <div className={styles.modalBackdrop} role="presentation" onClick={closeReviewModal}>
                    <section
                        className={styles.reviewModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="review-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <h2 id="review-modal-title">Oceń pobyt</h2>
                                <p>{selectedReservation.propertyTitle}</p>
                            </div>
                            <button className={styles.closeButton} type="button" onClick={closeReviewModal} aria-label="Zamknij">
                                <FiX aria-hidden="true" />
                            </button>
                        </div>

                        <form className={styles.reviewForm} onSubmit={handleReviewSubmit}>
                            <RatingField
                                label="Czystość"
                                value={reviewForm.cleanlinessRating}
                                onChange={(value) => setReviewForm((current) => ({ ...current, cleanlinessRating: value }))}
                            />
                            <RatingField
                                label="Komunikacja"
                                value={reviewForm.communicationRating}
                                onChange={(value) => setReviewForm((current) => ({ ...current, communicationRating: value }))}
                            />
                            <RatingField
                                label="Lokalizacja"
                                value={reviewForm.locationRating}
                                onChange={(value) => setReviewForm((current) => ({ ...current, locationRating: value }))}
                            />
                            <RatingField
                                label="Stosunek jakości do ceny"
                                value={reviewForm.valueRating}
                                onChange={(value) => setReviewForm((current) => ({ ...current, valueRating: value }))}
                            />
                            <label className={styles.commentField}>
                                <span>Komentarz</span>
                                <textarea
                                    value={reviewForm.comment}
                                    onChange={(event) =>
                                        setReviewForm((current) => ({ ...current, comment: event.target.value }))
                                    }
                                    placeholder="Napisz kilka słów o pobycie..."
                                />
                            </label>

                            {reviewError ? <p className={styles.errorMessage}>{reviewError}</p> : null}

                            <div className={styles.modalActions}>
                                <button className={styles.secondaryButton} type="button" onClick={closeReviewModal}>
                                    Anuluj
                                </button>
                                <button className={styles.primaryButton} type="submit" disabled={isSubmittingReview}>
                                    {isSubmittingReview ? 'Zapisywanie...' : 'Zapisz opinię'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            ) : null}
            <Footer />
        </div>
    );
}

type ReservationCardProps = {
    reservation: ReservationTileData;
    onReview: (reservation: ReservationTileData) => void;
};

function ReservationCard({ reservation, onReview }: ReservationCardProps) {
    const title = reservation.property?.title ?? reservation.propertyTitle;
    const city = reservation.property?.city ?? 'Lokalizacja niedostepna';
    const totalPrice = parsePrice(reservation.totalPrice);
    const status = getStatusMeta(reservation.status);
    const imageUrl = reservation.imageUrl ?? fallbackImage;

    return (
        <article className={styles.card}>
            <div className={styles.imageWrap}>
                <img src={imageUrl} alt={title} loading="lazy" />
                <span className={`${styles.statusBadge} ${styles[status.className]}`}>{status.label}</span>
            </div>

            <div className={styles.cardBody}>
                <div className={styles.titleRow}>
                    <h2>{title}</h2>
                    <strong>{formatCurrency(totalPrice)}</strong>
                </div>

                <p className={styles.location}>
                    <FiMapPin aria-hidden="true" />
                    {city}
                </p>

                <div className={styles.dateBox}>
                    <div>
                        <span>Zameldowanie</span>
                        <time dateTime={reservation.startDate}>{formatDate(reservation.startDate)}</time>
                    </div>
                    <div>
                        <span>Wymeldowanie</span>
                        <time dateTime={reservation.endDate}>{formatDate(reservation.endDate)}</time>
                    </div>
                </div>

                {reservation.canReview ? (
                    reservation.isReviewed ? (
                        <p className={styles.reviewInfo}>Pobyt został już oceniony.</p>
                    ) : (
                        <button className={styles.reviewButton} type="button" onClick={() => onReview(reservation)}>
                            <FiStar aria-hidden="true" />
                            Oceń
                        </button>
                    )
                ) : null}

                <div className={styles.actions}>
                    <Link className={styles.detailsLink} to={`/properties/${reservation.propertyId}`}>
                        Szczegóły
                    </Link>
                    {reservation.property?.hostId ? (
                        <Link
                            className={styles.messageLink}
                            to={`/messages/property/${reservation.propertyId}/chat/${reservation.property.hostId}`}
                            state={{
                                propertyTitle: title,
                                withUserName: reservation.property.hostName ?? 'Gospodarz',
                            }}
                            aria-label={`Wiadomość dotycząca ${title}`}
                        >
                            <FiMessageSquare aria-hidden="true" />
                        </Link>
                    ) : (
                        <Link className={styles.messageLink} to="/messages" aria-label={`Wiadomość dotycząca ${title}`}>
                            <FiMessageSquare aria-hidden="true" />
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}

type RatingFieldProps = {
    label: string;
    value: number;
    onChange: (value: number) => void;
};

function RatingField({ label, value, onChange }: RatingFieldProps) {
    return (
        <div className={styles.ratingField}>
            <div className={styles.ratingFieldHeader}>
                <span>{label}</span>
                <strong>{value > 0 ? Math.round(value) : 'Wybierz'}</strong>
            </div>
            <div className={styles.starRow} aria-label={label}>
                {Array.from({ length: 5 }, (_, index) => {
                    const fullValue = index + 1;
                    const fillPercent = Math.max(0, Math.min(100, (value - index) * 100));

                    return (
                        <div className={styles.starCell} key={fullValue}>
                            <span className={styles.starIcon} aria-hidden="true">
                                <span className={styles.starBase}>&#9733;</span>
                                <span className={styles.starFill} style={{ width: `${fillPercent}%` }}>
                                    &#9733;
                                </span>
                            </span>
                            <button
                                className={styles.starButton}
                                type="button"
                                onClick={() => onChange(fullValue)}
                                aria-label={`${fullValue} gwiazdki`}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function mapActiveBookingToReservation(booking: BookingDto, isReviewed: boolean): ReservationTileData {
    return {
        reservationId: booking.id,
        propertyId: booking.propertyId,
        startDate: booking.startDate,
        endDate: booking.endDate,
        totalPrice: booking.totalPrice,
        status: booking.status,
        property: null,
        imageUrl: null,
        propertyTitle: `Nieruchomość #${booking.propertyId}`,
        canReview: false,
        isReviewed,
        bookingId: booking.id,
        archivedBookingId: null,
    };
}

function mapArchivedBookingToReservation(booking: ArchivedBookingDto, isReviewed: boolean): ReservationTileData {
    return {
        reservationId: booking.id,
        propertyId: booking.propertyId,
        startDate: booking.startDate,
        endDate: booking.endDate,
        totalPrice: booking.totalPrice,
        status: booking.status,
        property: null,
        imageUrl: null,
        propertyTitle: booking.propertyTitle,
        canReview: true,
        isReviewed,
        bookingId: null,
        archivedBookingId: booking.id,
    };
}

function getStatusMeta(status: string) {
    switch (status) {
        case 'CONFIRMED':
            return { label: 'Potwierdzona', className: 'confirmedStatus' };
        case 'CANCELLED':
            return { label: 'Anulowana', className: 'cancelledStatus' };
        case 'COMPLETED':
            return { label: 'Zakończona', className: 'completedStatus' };
        case 'PENDING':
        default:
            return { label: 'Wkrótce', className: 'pendingStatus' };
    }
}

function validateReviewForm(form: ReviewForm) {
    if (!isValidRating(form.cleanlinessRating) ||
        !isValidRating(form.communicationRating) ||
        !isValidRating(form.locationRating) ||
        !isValidRating(form.valueRating)) {
        return 'Wszystkie cztery kategorie ocen muszą być wypełnione (od 1 do 5).';
    }

    return null;
}

function isValidRating(value: number) {
    return value >= 1 && value <= 5 && Number.isInteger(value);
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

function parsePrice(price: number | string) {
    const parsedPrice = typeof price === 'number' ? price : Number.parseFloat(price);
    return Number.isFinite(parsedPrice) ? parsedPrice : 0;
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: 0,
    }).format(value);
}

function formatDate(value: string) {
    const date = new Date(`${value}T00:00:00`);
    return new Intl.DateTimeFormat('pl-PL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}
