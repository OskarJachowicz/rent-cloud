import { type FormEvent, type MouseEvent, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown, FiHeart, FiSearch, FiSliders, FiStar, FiX } from 'react-icons/fi';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { getJwtToken } from '../../../lib/authToken';
import { userApi } from '../../user/services/userApi';
import { propertyCategories } from '../data/properties';
import { getProperties, getPropertyImages } from '../services/propertyApi';
import type { PropertyListing } from '../types';
import styles from './DiscoverHome.module.css';

type PropertyFilters = {
    city: string;
    startDate: string;
    endDate: string;
    guests: string;
    minPrice: string;
    maxPrice: string;
    bedrooms: string;
    beds: string;
    baths: string;
    category?: string;
};

type NumericFilterField = 'guests' | 'minPrice' | 'maxPrice' | 'bedrooms' | 'beds' | 'baths';
type SortOption = 'rating-desc' | 'rating-asc' | 'price-desc' | 'price-asc';

const PAGE_SIZE = 9;
const sortOptions: Array<{ value: SortOption; label: string }> = [
    { value: 'rating-desc', label: 'Ocena: od najwyższej' },
    { value: 'rating-asc', label: 'Ocena: od najniższej' },
    { value: 'price-desc', label: 'Cena: od najwyższej' },
    { value: 'price-asc', label: 'Cena: od najniższej' },
];

function DiscoverHome() {
    const [searchParams] = useSearchParams();
    const startDateInputRef = useRef<HTMLInputElement>(null);
    const endDateInputRef = useRef<HTMLInputElement>(null);
    const [properties, setProperties] = useState<PropertyListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterError, setFilterError] = useState<string | null>(null);
    const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);
    const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedSort, setSelectedSort] = useState<SortOption | null>(null);
    const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [filters, setFilters] = useState<PropertyFilters>({
        city: '',
        startDate: '',
        endDate: '',
        guests: '',
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        beds: '',
        baths: '',
        category: undefined,
    });
    const [appliedFilters, setAppliedFilters] = useState<PropertyFilters>({
        city: '',
        startDate: '',
        endDate: '',
        guests: '',
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        beds: '',
        baths: '',
        category: undefined,
    });
    const searchQuery = searchParams.get('q')?.trim() ?? '';

    const visibleProperties = useMemo(() => {
        const normalizedQuery = normalizeSearchValue(searchQuery);

        let filtered = properties.filter((property) => {
            const title = normalizeSearchValue(property.title);
            const city = normalizeSearchValue(property.city);

            return !normalizedQuery || title.includes(normalizedQuery) || city.includes(normalizedQuery);
        });

        if (selectedSort) {
            filtered = sortProperties(filtered, selectedSort);
        } else if (selectedCategory === 'TOP_RATED') {
            filtered = filtered.sort((a, b) => b.rating - a.rating);
        }

        return filtered;
    }, [properties, searchQuery, selectedCategory, selectedSort]);

    useEffect(() => {
        if (!getJwtToken()) {
            return;
        }

        let isMounted = true;

        userApi.getFavorites()
            .then((favorites) => {
                if (isMounted) {
                    setFavoriteIds(new Set(favorites.map((favorite) => favorite.id)));
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function loadProperties() {
            try {
                setIsLoading(true);
                setError(null);
                const guestCount = Number.parseInt(appliedFilters.guests, 10);
                const minPrice = parseOptionalNumber(appliedFilters.minPrice);
                const maxPrice = parseOptionalNumber(appliedFilters.maxPrice);
                const minBedrooms = parseOptionalInteger(appliedFilters.bedrooms);
                const minBeds = parseOptionalInteger(appliedFilters.beds);
                const minBaths = parseOptionalInteger(appliedFilters.baths);
                const hasDateRange = appliedFilters.startDate && appliedFilters.endDate;
                const response = await getProperties({
                    page: currentPage,
                    size: PAGE_SIZE,
                    city: appliedFilters.city.trim(),
                    minGuests: Number.isFinite(guestCount) && guestCount > 0 ? guestCount : undefined,
                    minPrice,
                    maxPrice,
                    minBedrooms,
                    minBeds,
                    minBaths,
                    startDate: hasDateRange ? appliedFilters.startDate : undefined,
                    endDate: hasDateRange ? appliedFilters.endDate : undefined,
                    category: appliedFilters.category,
                    isAvailable: true,
                });

                if (isMounted) {
                    setProperties(response.content);
                    setTotalPages(response.totalPages);
                }
            } catch {
                if (isMounted) {
                    setError('Nie udało się pobrać ofert. Sprawdź połączenie z internetem i spróbuj ponownie.');
                    setProperties([]);
                    setTotalPages(0);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        void loadProperties();

        return () => {
            isMounted = false;
        };
    }, [appliedFilters, currentPage]);

    useEffect(() => {
        setCurrentPage(0);
    }, [searchQuery]);

    function handleFilterChange(field: keyof PropertyFilters, value: string) {
        setFilterError(null);
        setFilters((currentFilters) => ({
            ...currentFilters,
            [field]: value,
        }));
    }

    function handleNumericFilterChange(field: NumericFilterField, value: string) {
        if (!value) {
            handleFilterChange(field, '');
            return;
        }

        const numericValue = field === 'minPrice' || field === 'maxPrice'
            ? Number.parseFloat(value)
            : Number.parseInt(value, 10);

        if (!Number.isFinite(numericValue)) {
            return;
        }

        handleFilterChange(field, String(Math.max(0, numericValue)));
    }

    function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        applyFilters();
    }

    function applyFilters() {
        const validationMessage = validateFilters(filters);

        if (validationMessage) {
            setFilterError(validationMessage);
            return;
        }

        setAppliedFilters({
            city: filters.city.trim(),
            startDate: filters.startDate,
            endDate: filters.endDate,
            guests: filters.guests,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            bedrooms: filters.bedrooms,
            beds: filters.beds,
            baths: filters.baths,
            category: selectedCategory === 'all' ? undefined : selectedCategory,
        });
        setCurrentPage(0);
        setIsAdvancedFiltersOpen(false);
    }

    function handleCategoryClick(categoryId: string) {
        setSelectedCategory(categoryId);
        setAppliedFilters((current) => ({
            ...current,
            category: (categoryId === 'all' || categoryId === 'TOP_RATED') ? undefined : categoryId,
        }));
        setCurrentPage(0);
    }

    function handleSortSelect(sortOption: SortOption) {
        setSelectedSort(sortOption);
        setIsSortMenuOpen(false);
    }

    function clearSort(event: MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        setSelectedSort(null);
        setIsSortMenuOpen(false);
    }

    function handleDateFieldClick(inputRef: RefObject<HTMLInputElement | null>) {
        const input = inputRef.current;

        if (!input) {
            return;
        }

        input.focus();
        input.showPicker?.();
    }

    return (
        <section className={styles.discover} aria-labelledby="discover-title">
            <div className={styles.heroRow}>
                <h1 id="discover-title">Odkrywaj wyjatkowe miejsca</h1>
                <form className={styles.searchPanel} aria-label="Wyszukiwarka pobytow" onSubmit={handleFilterSubmit}>
                    <label className={styles.searchField}>
                        <span className={styles.searchLabel}>Lokalizacja</span>
                        <input
                            type="text"
                            placeholder="Dokad jedziesz?"
                            value={filters.city}
                            onChange={(event) => handleFilterChange('city', event.target.value)}
                        />
                    </label>
                    <label
                        className={`${styles.searchField} ${styles.dateField}`}
                        onClick={() => handleDateFieldClick(startDateInputRef)}
                    >
                        <span className={styles.searchLabel}>Przyjazd</span>
                        <span className={styles.dateValue}>{formatDateFieldValue(filters.startDate)}</span>
                        <input
                            className={styles.dateInput}
                            ref={startDateInputRef}
                            type="date"
                            value={filters.startDate}
                            max={filters.endDate || undefined}
                            onChange={(event) => handleFilterChange('startDate', event.target.value)}
                        />
                    </label>
                    <label
                        className={`${styles.searchField} ${styles.dateField}`}
                        onClick={() => handleDateFieldClick(endDateInputRef)}
                    >
                        <span className={styles.searchLabel}>Wyjazd</span>
                        <span className={styles.dateValue}>{formatDateFieldValue(filters.endDate)}</span>
                        <input
                            className={styles.dateInput}
                            ref={endDateInputRef}
                            type="date"
                            value={filters.endDate}
                            min={filters.startDate || undefined}
                            onChange={(event) => handleFilterChange('endDate', event.target.value)}
                        />
                    </label>
                    <label className={styles.searchField}>
                        <span className={styles.searchLabel}>Goscie</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min="0"
                            step="1"
                            placeholder="Liczba gosci"
                            value={filters.guests}
                            onChange={(event) => handleNumericFilterChange('guests', event.target.value)}
                        />
                    </label>
                    <button
                        className={styles.advancedFilterButton}
                        type="button"
                        aria-expanded={isAdvancedFiltersOpen}
                        aria-controls="advanced-property-filters"
                        onClick={() => setIsAdvancedFiltersOpen((isOpen) => !isOpen)}
                    >
                        <FiSliders aria-hidden="true" />
                        <span>Filtry</span>
                    </button>
                    <button className={styles.filterButton} type="submit" aria-label="Filtruj nieruchomosci">
                        <FiSearch aria-hidden="true" />
                    </button>
                </form>
            </div>

            {isAdvancedFiltersOpen ? (
                <div className={styles.filterModalBackdrop} role="presentation">
                    <section
                        id="advanced-property-filters"
                        className={styles.filterModal}
                        aria-label="Dodatkowe filtry nieruchomosci"
                    >
                        <div className={styles.filterModalHeader}>
                            <h2>Filtry</h2>
                            <button
                                className={styles.closeFilterButton}
                                type="button"
                                aria-label="Zamknij filtry"
                                onClick={() => setIsAdvancedFiltersOpen(false)}
                            >
                                <FiX aria-hidden="true" />
                            </button>
                        </div>
                        <div className={styles.filterModalGrid}>
                            <label>
                                <span>Cena od</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={filters.minPrice}
                                    onChange={(event) => handleNumericFilterChange('minPrice', event.target.value)}
                                />
                            </label>
                            <label>
                                <span>Cena do</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={filters.maxPrice}
                                    onChange={(event) => handleNumericFilterChange('maxPrice', event.target.value)}
                                />
                            </label>
                            <label>
                                <span>Sypialnie</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={filters.bedrooms}
                                    onChange={(event) => handleNumericFilterChange('bedrooms', event.target.value)}
                                />
                            </label>
                            <label>
                                <span>Lozka</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={filters.beds}
                                    onChange={(event) => handleNumericFilterChange('beds', event.target.value)}
                                />
                            </label>
                            <label>
                                <span>Lazienki</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={filters.baths}
                                    onChange={(event) => handleNumericFilterChange('baths', event.target.value)}
                                />
                            </label>
                        </div>
                        <div className={styles.filterModalActions}>
                            <button
                                className={styles.clearFilterButton}
                                type="button"
                                onClick={() => {
                                    setFilterError(null);
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        minPrice: '',
                                        maxPrice: '',
                                        bedrooms: '',
                                        beds: '',
                                        baths: '',
                                    }));
                                }}
                            >
                                Wyczysc
                            </button>
                            <button className={styles.applyFilterButton} type="button" onClick={applyFilters}>
                                Zastosuj
                            </button>
                        </div>
                    </section>
                </div>
            ) : null}

            {filterError ? <p className={styles.validationMessage}>{filterError}</p> : null}

            <div className={styles.categorySortRow}>
            <div className={styles.sortBar}>
                <div className={styles.sortDropdown}>
                    <div
                        className={`${styles.sortButton} ${selectedSort ? styles.activeSortButton : ''}`}
                    >
                        <button
                            className={styles.sortMenuButton}
                            type="button"
                            aria-expanded={isSortMenuOpen}
                            aria-haspopup="menu"
                            onClick={() => setIsSortMenuOpen((isOpen) => !isOpen)}
                        >
                            <span>{selectedSort ? getSortLabel(selectedSort) : 'Sortuj'}</span>
                            {!selectedSort ? <FiChevronDown aria-hidden="true" /> : null}
                        </button>
                        {selectedSort ? (
                            <button
                                className={styles.clearSortButton}
                                type="button"
                                aria-label="Wyczyść sortowanie"
                                onClick={clearSort}
                            >
                                <FiX aria-hidden="true" />
                            </button>
                        ) : null}
                    </div>

                    {isSortMenuOpen ? (
                        <div className={styles.sortMenu} role="menu">
                            {sortOptions.map((option) => (
                                <button
                                    className={selectedSort === option.value ? styles.activeSortOption : ''}
                                    key={option.value}
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={selectedSort === option.value}
                                    onClick={() => handleSortSelect(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    ) : null}
                </div>
            </div>

            <nav className={styles.categories} aria-label="Kategorie miejsc">
                {propertyCategories.map((category) => (
                    <button
                        className={`${styles.categoryPill} ${selectedCategory === category.id ? styles.activeCategory : ''}`}
                        key={category.id}
                        type="button"
                        onClick={() => handleCategoryClick(category.id)}
                    >
                        <span aria-hidden="true">{category.icon}</span>
                        {category.label}
                    </button>
                ))}
            </nav>
            </div>

            {isLoading ? <p className={styles.statusMessage}>Ladowanie nieruchomosci...</p> : null}
            {error ? <p className={styles.errorMessage} role="alert">{error}</p> : null}
            {!isLoading && !error && visibleProperties.length === 0 ? (
                <p className={styles.statusMessage}>
                    {searchQuery ? `Brak nieruchomosci dla frazy "${searchQuery}".` : 'Brak nieruchomosci do wynajecia'}
                </p>
            ) : null}

            {!isLoading && !error && visibleProperties.length > 0 ? (
                <>
                    <div className={styles.grid}>
                        {visibleProperties.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                isFavoriteInitial={favoriteIds.has(property.id)}
                            />
                        ))}
                    </div>
                    {totalPages > 1 ? (
                        <nav className={styles.pagination} aria-label="Paginacja nieruchomosci">
                            <button
                                className={styles.pageButton}
                                type="button"
                                disabled={currentPage === 0}
                                onClick={() => setCurrentPage((page) => Math.max(0, page - 1))}
                            >
                                Poprzednia
                            </button>
                            {Array.from({ length: totalPages }, (_, index) => (
                                <button
                                    key={index}
                                    className={`${styles.pageButton} ${currentPage === index ? styles.activePageButton : ''}`}
                                    type="button"
                                    aria-current={currentPage === index ? 'page' : undefined}
                                    onClick={() => setCurrentPage(index)}
                                >
                                    {index + 1}
                                </button>
                            ))}
                            <button
                                className={styles.pageButton}
                                type="button"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => setCurrentPage((page) => Math.min(totalPages - 1, page + 1))}
                            >
                                Nastepna
                            </button>
                        </nav>
                    ) : null}
                </>
            ) : null}
        </section>
    );
}

type PropertyCardProps = {
    property: PropertyListing;
    isFavoriteInitial?: boolean;
    onFavoriteToggle?: (id: number, isFavorite: boolean) => void;
};

export function PropertyCard({ property, isFavoriteInitial = false, onFavoriteToggle }: PropertyCardProps) {
    const navigate = useNavigate();
    const price = new Intl.NumberFormat('pl-PL').format(property.pricePerNight);
    const rating = property.rating > 0 ? property.rating.toFixed(property.rating % 1 === 0 ? 1 : 2) : 'Nowe';
    const detailsPath = `/properties/${property.id}`;
    const [mainImage, setMainImage] = useState<string | null>(property.imageUrl || null);
    const [localFavorite, setLocalFavorite] = useState<boolean | null>(null);
    const [isFavLoading, setIsFavLoading] = useState(false);
    const isFavorite = localFavorite ?? isFavoriteInitial;

    useEffect(() => {
        if (property.imageUrl) {
            return;
        }

        let isMounted = true;

        getPropertyImages(property.id)
            .then((images) => {
                if (isMounted && images.length > 0) {
                    const coverImage = images.find((image) => image.isMain) || images[0];
                    setMainImage(coverImage.imageUrl);
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, [property.id, property.imageUrl]);

    async function handleFavoriteClick(event: MouseEvent) {
        event.stopPropagation();

        if (isFavLoading) {
            return;
        }

        setIsFavLoading(true);

        try {
            const nextFavoriteStatus = !isFavorite;
            setLocalFavorite(nextFavoriteStatus);

            if (nextFavoriteStatus) {
                await userApi.addFavorite(property.id);
            } else {
                await userApi.removeFavorite(property.id);
            }

            onFavoriteToggle?.(property.id, nextFavoriteStatus);
        } catch {
            setLocalFavorite(isFavorite);
            alert('Aby dodac do ulubionych, musisz byc zalogowany.');
        } finally {
            setIsFavLoading(false);
        }
    }

    return (
        <article
            className={styles.card}
            role="link"
            tabIndex={0}
            onClick={() => navigate(detailsPath)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    navigate(detailsPath);
                }
            }}
            aria-label={`Zobacz szczegoly: ${property.title}`}
        >
            <div className={styles.imageWrap}>
                {mainImage ? (
                    <img src={mainImage} alt={property.title} loading="lazy" />
                ) : (
                    <div className={styles.imagePlaceholder}>
                        <span>{property.city}</span>
                    </div>
                )}
                {property.isAvailable ? <span className={styles.badge}>Dostepne</span> : null}
                <button
                    className={styles.favoriteButton}
                    type="button"
                    aria-label={isFavorite ? 'Usun z ulubionych' : 'Dodaj do ulubionych'}
                    onClick={handleFavoriteClick}
                    style={{
                        transition: 'all 0.2s ease',
                        cursor: isFavLoading ? 'wait' : 'pointer',
                    }}
                >
                    <FiHeart
                        aria-hidden="true"
                        size={24}
                        color="#ff385c"
                        fill={isFavorite ? '#ff385c' : 'none'}
                    />
                </button>
            </div>

            <div className={styles.cardBody}>
                <div className={styles.titleRow}>
                    <h2>{property.title}</h2>
                    <span className={styles.rating}>
                        <FiStar aria-hidden="true" />
                        {rating}
                    </span>
                </div>
                <p>
                    {property.city}, Polska • {property.highlight} • do {property.maxGuests} gosci
                </p>
                <div className={styles.priceRow}>
                    <strong>{price} zl</strong>
                    <span>/ noc</span>
                    <button className={styles.detailsButton} type="button">Szczegoly</button>
                </div>
            </div>
        </article>
    );
}

function normalizeSearchValue(value: string) {
    return value
        .toLocaleLowerCase('pl-PL')
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '');
}

function formatDateFieldValue(value: string) {
    if (!value) {
        return 'Dodaj date';
    }

    return new Intl.DateTimeFormat('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

function validateFilters(filters: PropertyFilters) {
    const guestCount = Number.parseInt(filters.guests, 10);
    const minPrice = Number.parseFloat(filters.minPrice);
    const maxPrice = Number.parseFloat(filters.maxPrice);

    if (filters.guests && (!Number.isFinite(guestCount) || guestCount < 0)) {
        return 'Liczba gosci nie moze byc ujemna.';
    }

    if (filters.minPrice && (!Number.isFinite(minPrice) || minPrice < 0)) {
        return 'Cena od nie moze byc ujemna.';
    }

    if (filters.maxPrice && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
        return 'Cena do nie moze byc ujemna.';
    }

    if (filters.minPrice && filters.maxPrice && maxPrice < minPrice) {
        return 'Cena do nie moze byc nizsza niz cena od.';
    }

    const roomFields: Array<[string, string]> = [
        [filters.bedrooms, 'Liczba sypialni'],
        [filters.beds, 'Liczba lozek'],
        [filters.baths, 'Liczba lazienek'],
    ];

    for (const [value, label] of roomFields) {
        const parsedValue = Number.parseInt(value, 10);

        if (value && (!Number.isInteger(parsedValue) || parsedValue < 0)) {
            return `${label} nie moze byc ujemna.`;
        }
    }

    if ((filters.startDate && !filters.endDate) || (!filters.startDate && filters.endDate)) {
        return 'Wybierz date przyjazdu i wyjazdu.';
    }

    if (filters.startDate && filters.endDate && filters.endDate <= filters.startDate) {
        return 'Data wyjazdu musi byc pozniejsza niz data przyjazdu.';
    }

    return null;
}

function parseOptionalNumber(value: string) {
    const parsedValue = Number.parseFloat(value);

    return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : undefined;
}

function parseOptionalInteger(value: string) {
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue >= 0 ? parsedValue : undefined;
}

function getSortLabel(sortOption: SortOption) {
    return sortOptions.find((option) => option.value === sortOption)?.label ?? 'Sortuj';
}

function sortProperties(properties: PropertyListing[], sortOption: SortOption) {
    return [...properties].sort((firstProperty, secondProperty) => {
        switch (sortOption) {
            case 'rating-desc':
                return secondProperty.rating - firstProperty.rating;
            case 'rating-asc':
                return firstProperty.rating - secondProperty.rating;
            case 'price-desc':
                return secondProperty.pricePerNight - firstProperty.pricePerNight;
            case 'price-asc':
                return firstProperty.pricePerNight - secondProperty.pricePerNight;
            default:
                return 0;
        }
    });
}

export default DiscoverHome;
