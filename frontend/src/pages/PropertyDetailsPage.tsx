import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
    FiAward,
    FiChevronDown,
    FiChevronLeft,
    FiChevronRight,
    FiGrid,
    FiHeart,
    FiKey,
    FiMapPin,
    FiShield,
    FiStar,
    FiX,
} from 'react-icons/fi';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { createBooking } from '../features/bookings/services/bookingApi';
import { propertyCategories } from '../features/properties/data/properties';
import { getPropertyById, getPropertyImages } from '../features/properties/services/propertyApi';
import type { PropertyDto, PropertyImageDto } from '../features/properties/types';
import { getPropertyReviews, type ReviewDto } from '../features/reviews/services/reviewApi';
import { userApi } from '../features/user/services/userApi';
import { getJwtToken } from '../lib/authToken';
import styles from './PropertyDetailsPage.module.css';

const propertyMarkerIcon = L.divIcon({
    className: 'property-map-marker',
    html: '<span></span>',
    iconAnchor: [18, 36],
    iconSize: [36, 36],
    popupAnchor: [0, -34],
});

function PropertyDetailsPage() {
    const { propertyId } = useParams();
    const propertyNumericId = Number(propertyId);
    const [property, setProperty] = useState<PropertyDto | null>(null);
    const [propertyImages, setPropertyImages] = useState<PropertyImageDto[]>([]);
    const [reviews, setReviews] = useState<ReviewDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
    const [activeGalleryImageIndex, setActiveGalleryImageIndex] = useState(0);
    const [bookingForm, setBookingForm] = useState({
        startDate: '',
        endDate: '',
        guests: '1',
    });
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
    const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isFavoriteSubmitting, setIsFavoriteSubmitting] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadProperty() {
            if (!Number.isFinite(propertyNumericId) || propertyNumericId <= 0) {
                setError('Nieprawidlowy identyfikator nieruchomosci.');
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const [fetchedProperty, fetchedImages, favoriteIds, fetchedReviews] = await Promise.all([
                    getPropertyById(propertyNumericId),
                    getPropertyImages(propertyNumericId).catch(() => []),
                    getJwtToken()
                        ? userApi.getFavorites()
                            .then((favorites) => new Set(favorites.map((favorite) => favorite.id)))
                            .catch(() => new Set<number>())
                        : Promise.resolve(new Set<number>()),
                    getPropertyReviews(propertyNumericId).catch(() => []),
                ]);

                if (isMounted) {
                    setProperty(fetchedProperty);
                    setPropertyImages(fetchedImages);
                    setIsFavorite(favoriteIds.has(propertyNumericId));
                    setReviews(fetchedReviews);
                }
            } catch {
                if (isMounted) {
                    setError('Nie udalo sie pobrac szczegolow nieruchomosci.');
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadProperty();

        return () => {
            isMounted = false;
        };
    }, [propertyNumericId]);

    if (isLoading || error || !property) {
        return (
            <div className="page-shell">
                <Header variant="app" />
                <main className={styles.details} aria-live="polite">
                    <div className={error ? styles.errorState : styles.loadingState}>
                        {error ?? 'Ladowanie szczegolow nieruchomosci...'}
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const loadedProperty = property;
    const title = loadedProperty.title;
    const locationLabel = `${loadedProperty.city}, Polska`;
    const description = loadedProperty.description || 'Brak opisu tej nieruchomosci.';
    const nightlyPrice = parsePrice(loadedProperty.pricePerNight);
    const validationMessage = validateBookingForm(bookingForm, loadedProperty.maxGuests);
    const nights = calculateNights(bookingForm.startDate, bookingForm.endDate);
    const subtotal = nightlyPrice * nights;
    const total = subtotal;
    const ratingLabel = formatRatingLabel(loadedProperty.averageRating);
    const today = getTodayDate();
    const coordinates = getPropertyCoordinates(loadedProperty);
    const bedrooms = loadedProperty.numOfBedrooms ?? 0;
    const beds = loadedProperty.numOfBeds ?? 0;
    const baths = loadedProperty.numOfBaths ?? 0;
    const propertyGalleryImages = getGalleryImageUrls(propertyImages);
    const previewGalleryImages = getPreviewGalleryImages(propertyGalleryImages);
    const activeGalleryImage = propertyGalleryImages[activeGalleryImageIndex] ?? propertyGalleryImages[0];
    const hostName = getHostName(loadedProperty.hostName);
    const hostLabel = hostName;
    const hostInitial = hostName.charAt(0).toLocaleUpperCase('pl-PL');
    const availabilityLabel = loadedProperty.isAvailable ? 'Oferta aktywna' : 'Oferta nieaktywna';
    const categoryLabel = getCategoryLabel(loadedProperty.category);

    function handleBookingFieldChange(field: keyof typeof bookingForm, value: string) {
        setBookingError(null);
        setBookingSuccess(null);
        setBookingForm((currentForm) => ({
            ...currentForm,
            [field]: value,
        }));
    }

    async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const message = validateBookingForm(bookingForm, loadedProperty.maxGuests);

        if (message) {
            setBookingError(message);
            return;
        }

        if (!getJwtToken()) {
            setBookingError('Musisz byc zalogowany, aby zarezerwowac nieruchomosc.');
            return;
        }

        try {
            setIsBookingSubmitting(true);
            setBookingError(null);
            setBookingSuccess(null);
            await createBooking({
                propertyId: loadedProperty.id,
                startDate: bookingForm.startDate,
                endDate: bookingForm.endDate,
                guestCount: Number(bookingForm.guests),
            });

            setBookingSuccess('Rezerwacja zostala utworzona.');
        } catch {
            setBookingError('Nie udalo sie utworzyc rezerwacji. Sprawdz termin i sproboj ponownie.');
        } finally {
            setIsBookingSubmitting(false);
        }
    }

    function openGalleryModal(index = 0) {
        setActiveGalleryImageIndex(index);
        setIsGalleryModalOpen(true);
    }

    function closeGalleryModal() {
        setIsGalleryModalOpen(false);
    }

    function showPreviousGalleryImage() {
        setActiveGalleryImageIndex((currentIndex) =>
            currentIndex === 0 ? propertyGalleryImages.length - 1 : currentIndex - 1,
        );
    }

    function showNextGalleryImage() {
        setActiveGalleryImageIndex((currentIndex) =>
            currentIndex === propertyGalleryImages.length - 1 ? 0 : currentIndex + 1,
        );
    }

    async function handleFavoriteToggle() {
        if (!getJwtToken()) {
            alert('Musisz byc zalogowany, aby zapisac nieruchomosc do ulubionych.');
            return;
        }

        if (isFavoriteSubmitting) {
            return;
        }

        setIsFavoriteSubmitting(true);

        try {
            const nextFavoriteState = !isFavorite;
            setIsFavorite(nextFavoriteState);

            if (nextFavoriteState) {
                await userApi.addFavorite(loadedProperty.id);
            } else {
                await userApi.removeFavorite(loadedProperty.id);
            }
        } catch {
            setIsFavorite((currentState) => !currentState);
            alert('Nie udalo sie zaktualizowac ulubionych. Sprobuj ponownie.');
        } finally {
            setIsFavoriteSubmitting(false);
        }
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.details} aria-labelledby="property-title">
                <section className={styles.heading}>
                    <div className={styles.titleRowTop}>
                        <h1 id="property-title">{title}</h1>
                        <button
                            className={`${styles.saveButton} ${isFavorite ? styles.activeSaveButton : ''}`}
                            type="button"
                            onClick={handleFavoriteToggle}
                            disabled={isFavoriteSubmitting}
                        >
                            <FiHeart aria-hidden="true" fill={isFavorite ? 'currentColor' : 'none'} size={18} />
                            <span>{isFavorite ? 'Zapisano' : 'Zapisz'}</span>
                        </button>
                    </div>

                    <div className={styles.metaRow}>
                        <span>
                            <FiStar aria-hidden="true" />
                            <strong>{ratingLabel}</strong>
                        </span>
                        <span aria-hidden="true">•</span>
                        <span>
                            <FiMapPin aria-hidden="true" />
                            {locationLabel}
                        </span>
                        {categoryLabel ? (
                            <>
                                <span aria-hidden="true">•</span>
                                <span>{categoryLabel}</span>
                            </>
                        ) : null}
                    </div>
                </section>

                <section className={styles.gallery} aria-label="Zdjecia nieruchomosci">
                    <GalleryPreviewItem
                        className={styles.heroImage}
                        imageUrl={previewGalleryImages[0]}
                        label={`${title} - zdjecie 1`}
                    />
                    <GalleryPreviewItem imageUrl={previewGalleryImages[1]} label={`${title} - zdjecie 2`} />
                    <GalleryPreviewItem imageUrl={previewGalleryImages[2]} label={`${title} - zdjecie 3`} />
                    <GalleryPreviewItem imageUrl={previewGalleryImages[3]} label={`${title} - zdjecie 4`} />
                    <div className={styles.galleryTile}>
                        <GalleryPreviewItem imageUrl={previewGalleryImages[4]} label={`${title} - zdjecie 5`} />
                        {propertyGalleryImages.length > 0 ? <button type="button" onClick={() => openGalleryModal(0)}>
                            <FiGrid aria-hidden="true" />
                            Pokaż wszystkie
                        </button> : null}
                    </div>
                </section>

                {isGalleryModalOpen && propertyGalleryImages.length > 0 ? (
                    <div className={styles.galleryModalBackdrop} role="presentation">
                        <div
                            className={styles.galleryModal}
                            role="dialog"
                            aria-label="Galeria zdjec nieruchomosci"
                            aria-modal="true"
                        >
                            <div className={styles.galleryModalHeader}>
                                <strong>
                                    {activeGalleryImageIndex + 1} / {propertyGalleryImages.length}
                                </strong>
                                <button type="button" aria-label="Zamknij galerie" onClick={closeGalleryModal}>
                                    <FiX aria-hidden="true" />
                                </button>
                            </div>

                            <div className={styles.galleryModalImageWrap}>
                                {propertyGalleryImages.length > 1 ? (
                                    <button
                                        className={styles.galleryModalNav}
                                        type="button"
                                        aria-label="Poprzednie zdjecie"
                                        onClick={showPreviousGalleryImage}
                                    >
                                        <FiChevronLeft aria-hidden="true" />
                                    </button>
                                ) : null}
                                <img src={activeGalleryImage} alt={`${title} - zdjecie ${activeGalleryImageIndex + 1}`} />
                                {propertyGalleryImages.length > 1 ? (
                                    <button
                                        className={styles.galleryModalNav}
                                        type="button"
                                        aria-label="Nastepne zdjecie"
                                        onClick={showNextGalleryImage}
                                    >
                                        <FiChevronRight aria-hidden="true" />
                                    </button>
                                ) : null}
                            </div>

                            {propertyGalleryImages.length > 1 ? (
                                <div className={styles.galleryThumbnails} aria-label="Miniatury zdjec">
                                    {propertyGalleryImages.map((imageUrl, index) => (
                                        <button
                                            className={
                                                index === activeGalleryImageIndex
                                                    ? styles.activeGalleryThumbnail
                                                    : styles.galleryThumbnail
                                            }
                                            type="button"
                                            key={`${imageUrl}-${index}`}
                                            aria-label={`Pokaz zdjecie ${index + 1}`}
                                            onClick={() => setActiveGalleryImageIndex(index)}
                                        >
                                            <img src={imageUrl} alt="" />
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    </div>
                ) : null}

                <div className={styles.contentGrid}>
                    <div className={styles.mainContent}>
                        <section className={styles.hostSection}>
                            <div>
                                <h2>Oferta gospodarza: {hostLabel}</h2>
                                <p>
                                    {formatCountLabel(loadedProperty.maxGuests, 'gość', 'gości', 'gości')} ·{' '}
                                    {formatCountLabel(bedrooms, 'sypialnia', 'sypialnie', 'sypialni')} ·{' '}
                                    {formatCountLabel(beds, 'łóżko', 'łóżka', 'łóżek')} ·{' '}
                                    {formatCountLabel(baths, 'łazienka', 'łazienki', 'łazienek')}
                                </p>
                            </div>
                            <div className={styles.hostAvatar} aria-label={hostLabel}>
                                <strong>{hostInitial}</strong>
                                <span>
                                    <FiShield aria-hidden="true" />
                                </span>
                            </div>
                        </section>

                        <section className={styles.featureList} aria-label="Najważniejsze informacje">
                            <Feature icon={<FiAward />} title={availabilityLabel}>
                                Status dostępności pochodzi z danych ogłoszenia.
                            </Feature>
                            <Feature icon={<FiMapPin />} title="Lokalizacja">
                                {coordinates
                                    ? `${locationLabel}, współrzędne: ${coordinates[0].toFixed(6)}, ${coordinates[1].toFixed(6)}.`
                                    : `${locationLabel}. Brak wspolrzednych lokalizacji.`}
                            </Feature>
                            <Feature icon={<FiKey />} title="Parametry pobytu">
                                {formatCountLabel(loadedProperty.maxGuests, 'gość', 'gości', 'gości')},{' '}
                                {formatCountLabel(bedrooms, 'sypialnia', 'sypialnie', 'sypialni')},{' '}
                                {formatCountLabel(beds, 'łóżko', 'łóżka', 'łóżek')},{' '}
                                {formatCountLabel(baths, 'łazienka', 'łazienki', 'łazienek')}.
                            </Feature>
                        </section>

                        <section className={styles.section}>
                            <h2>O tej nieruchomości</h2>
                            <p>{description}</p>
                        </section>

                    </div>

                    <aside className={styles.bookingCard} aria-label="Panel rezerwacji">
                        <form onSubmit={handleBookingSubmit} noValidate>
                            <div className={styles.priceHeader}>
                                <div>
                                    <strong>{formatCurrency(nightlyPrice)}</strong>
                                    <span>/ noc</span>
                                </div>
                                <span>
                                    <FiStar aria-hidden="true" />
                                    {ratingLabel}
                                </span>
                            </div>

                            <div className={styles.bookingFields}>
                                <label>
                                    <span>Przyjazd</span>
                                    <input
                                        type="date"
                                        value={bookingForm.startDate}
                                        min={today}
                                        max={bookingForm.endDate || undefined}
                                        onChange={(event) => handleBookingFieldChange('startDate', event.target.value)}
                                        required
                                    />
                                </label>
                                <label>
                                    <span>Wyjazd</span>
                                    <input
                                        type="date"
                                        value={bookingForm.endDate}
                                        min={bookingForm.startDate || today}
                                        onChange={(event) => handleBookingFieldChange('endDate', event.target.value)}
                                        required
                                    />
                                </label>
                                <label className={styles.guestsField}>
                                    <span>Liczba Gości</span>
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        min="1"
                                        max={loadedProperty.maxGuests}
                                        step="1"
                                        value={bookingForm.guests}
                                        onChange={(event) => handleBookingFieldChange('guests', event.target.value)}
                                        required
                                    />
                                    <FiChevronDown aria-hidden="true" />
                                </label>
                            </div>

                            {bookingError ? <p className={styles.bookingError}>{bookingError}</p> : null}
                            {!bookingError && validationMessage ? (
                                <p className={styles.bookingHint}>{validationMessage}</p>
                            ) : null}
                            {bookingSuccess ? <p className={styles.bookingSuccess}>{bookingSuccess}</p> : null}

                            <button className={styles.bookButton} type="submit" disabled={isBookingSubmitting}>
                                {isBookingSubmitting ? 'Rezerwuję...' : 'Zarezerwuj teraz'}
                            </button>
                            <p className={styles.chargeNote}>Nie będziesz jeszcze obciążony</p>

                            <dl className={styles.priceBreakdown}>
                                <div>
                                    <dt>
                                        {formatCurrency(nightlyPrice)} x {nights} nocy
                                    </dt>
                                    <dd>{formatCurrency(subtotal)}</dd>
                                </div>
                                <div className={styles.totalRow}>
                                    <dt>Suma</dt>
                                    <dd>{formatCurrency(total)}</dd>
                                </div>
                            </dl>

                            <div className={styles.guarantee}>
                                <FiShield aria-hidden="true" />
                                {availabilityLabel}. Maksymalna liczba gości: {loadedProperty.maxGuests}.
                            </div>
                        </form>
                    </aside>
                </div>

                <section className={styles.reviews}>
                    <h2>
                        <FiStar aria-hidden="true" />
                        Oceny i opinie
                    </h2>

                    {reviews.length > 0 ? (
                        <div className={styles.reviewGrid}>
                            {reviews.map((review) => (
                                <article key={review.id} className={styles.review}>
                                    <header>
                                        <div className={styles.hostAvatar} style={{ width: '3rem', height: '3rem', fontSize: '1.1rem' }}>
                                            <strong>{review.reviewerName ? review.reviewerName.charAt(0).toLocaleUpperCase('pl-PL') : 'G'}</strong>
                                        </div>
                                        <div>
                                            <h3>{review.reviewerName || 'Gość'}</h3>
                                            <span>{new Date(review.createdAt).toLocaleDateString('pl-PL')}</span>
                                        </div>
                                    </header>
                                    <p>{review.comment}</p>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p style={{ marginTop: '1rem', color: '#5d6675' }}>Ta oferta nie ma jeszcze żadnych opinii.</p>
                    )}
                </section>

                <section className={styles.mapSection}>
                    <h2>Gdzie się zatrzymasz</h2>
                    <div className={styles.mapFrame}>
                        {coordinates ? (
                            <MapContainer
                                center={coordinates}
                                className={styles.map}
                                key={`${coordinates[0]}-${coordinates[1]}`}
                                scrollWheelZoom={false}
                                zoom={14}
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <Marker icon={propertyMarkerIcon} position={coordinates}>
                                    <Popup>
                                        <strong>{title}</strong>
                                        <br />
                                        {locationLabel}
                                    </Popup>
                                </Marker>
                            </MapContainer>
                        ) : (
                            <div className={styles.mapFallback}>
                                <FiMapPin aria-hidden="true" />
                                Brak wspolrzednych lokalizacji dla tej nieruchomosci.
                            </div>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}

function parsePrice(price: number | string) {
    const parsedPrice = typeof price === 'number' ? price : Number.parseFloat(price);

    return Number.isFinite(parsedPrice) ? parsedPrice : 0;
}

function getGalleryImageUrls(images: PropertyImageDto[]) {
    return [...images]
        .sort((firstImage, secondImage) => Number(Boolean(secondImage.isMain)) - Number(Boolean(firstImage.isMain)))
        .map((image) => image.imageUrl)
        .filter(Boolean);
}

function getPreviewGalleryImages(images: string[]) {
    return Array.from({ length: 5 }, (_, index) => images[index] ?? null);
}

function getPropertyCoordinates(property: PropertyDto): [number, number] | null {
    const latitude = parseCoordinate(property.locationLat);
    const longitude = parseCoordinate(property.locationLng);

    if (latitude === null || longitude === null) {
        return null;
    }

    return [latitude, longitude];
}

function parseCoordinate(value: number | string | null) {
    if (value === null) {
        return null;
    }

    const coordinate = typeof value === 'number' ? value : Number.parseFloat(value);

    return Number.isFinite(coordinate) ? coordinate : null;
}

function calculateNights(startDate: string, endDate: string) {
    if (!startDate || !endDate) {
        return 0;
    }

    const startTime = new Date(`${startDate}T00:00:00`).getTime();
    const endTime = new Date(`${endDate}T00:00:00`).getTime();
    const millisecondsInDay = 24 * 60 * 60 * 1000;
    const nights = Math.round((endTime - startTime) / millisecondsInDay);

    return Number.isFinite(nights) && nights > 0 ? nights : 0;
}

type BookingForm = {
    startDate: string;
    endDate: string;
    guests: string;
};

function validateBookingForm(form: BookingForm, maxGuests: number) {
    const today = getTodayDate();
    const guestCount = Number(form.guests);

    if (!form.startDate || !form.endDate) {
        return 'Wybierz date przyjazdu i wyjazdu.';
    }

    if (form.startDate < today) {
        return 'Data przyjazdu nie moze byc z przeszlosci.';
    }

    if (form.endDate <= form.startDate) {
        return 'Data wyjazdu musi byc pozniejsza niz data przyjazdu.';
    }

    if (!Number.isInteger(guestCount) || guestCount < 1) {
        return 'Podaj liczbe gosci wieksza od zera.';
    }

    if (guestCount > maxGuests) {
        return `Ta nieruchomosc przyjmuje maksymalnie ${maxGuests} gosci.`;
    }

    return null;
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: 0,
    }).format(value);
}

function formatRatingLabel(value: number | null) {
    if (value === null || value <= 0) {
        return 'Brak ocen';
    }

    return value.toFixed(value % 1 === 0 ? 1 : 2);
}

function formatCountLabel(value: number, singular: string, few: string, many: string) {
    const absoluteValue = Math.abs(value);
    const lastDigit = absoluteValue % 10;
    const lastTwoDigits = absoluteValue % 100;
    const label =
        value === 1
            ? singular
            : lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)
                ? few
                : many;

    return `${value} ${label}`;
}

function getCategoryLabel(categoryId: string | undefined) {
    if (!categoryId) {
        return null;
    }

    return propertyCategories.find((category) => category.id === categoryId)?.label ?? categoryId;
}

function getHostName(hostName: string | null) {
    const normalizedHostName = hostName?.trim();

    return normalizedHostName && normalizedHostName.length > 0 ? normalizedHostName : 'Gospodarz';
}

type FeatureProps = {
    icon: ReactNode;
    title: string;
    children: ReactNode;
};

type GalleryPreviewItemProps = {
    imageUrl: string | null;
    label: string;
    className?: string;
};

function GalleryPreviewItem({ imageUrl, label, className }: GalleryPreviewItemProps) {
    if (imageUrl) {
        return <img className={className} src={imageUrl} alt={label} />;
    }

    return (
        <div className={`${styles.galleryPlaceholder} ${className ?? ''}`}>
            <FiGrid aria-hidden="true" />
            <span>Brak zdjecia</span>
        </div>
    );
}

function Feature({ icon, title, children }: FeatureProps) {
    return (
        <div className={styles.feature}>
            <span aria-hidden="true">{icon}</span>
            <div>
                <h3>{title}</h3>
                <p>{children}</p>
            </div>
        </div>
    );
}

export default PropertyDetailsPage;
