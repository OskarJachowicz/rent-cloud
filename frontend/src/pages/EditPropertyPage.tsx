import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { propertyCategories } from '../features/properties/data/properties';
import {
    getPropertyById,
    getPropertyImages,
    updateProperty,
    uploadPropertyImage,
    deletePropertyImage,
    setMainPropertyImage,
} from '../features/properties/services/propertyApi';
import type { PropertyDto, PropertyImageDto } from '../features/properties/types';
import styles from './CreatePropertyPage.module.css';

type PropertyForm = {
    title: string;
    city: string;
    address: string;
    description: string;
    pricePerNight: string;
    maxGuests: string;
    numOfBedrooms: string;
    numOfBeds: string;
    numOfBaths: string;
    category: string;
    isAvailable: boolean;
};

const categoryOptions = propertyCategories.filter((category) => category.id !== 'all' && category.id !== 'TOP_RATED');

export default function EditPropertyPage() {
    const { propertyId } = useParams();
    const propertyNumericId = Number(propertyId);
    const navigate = useNavigate();
    const [property, setProperty] = useState<PropertyDto | null>(null);
    const [images, setImages] = useState<PropertyImageDto[]>([]);
    const [form, setForm] = useState<PropertyForm | null>(null);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedNewMainIndex, setSelectedNewMainIndex] = useState<number | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadProperty() {
            if (!Number.isFinite(propertyNumericId) || propertyNumericId <= 0) {
                setError('Nieprawidlowy identyfikator oferty.');
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const [fetchedProperty, fetchedImages] = await Promise.all([
                    getPropertyById(propertyNumericId),
                    getPropertyImages(propertyNumericId).catch(() => []),
                ]);

                if (isMounted) {
                    setProperty(fetchedProperty);
                    setImages(fetchedImages);
                    setForm({
                        title: fetchedProperty.title,
                        city: fetchedProperty.city,
                        address: '',
                        description: fetchedProperty.description ?? '',
                        pricePerNight: String(fetchedProperty.pricePerNight),
                        maxGuests: String(fetchedProperty.maxGuests),
                        numOfBedrooms: String(fetchedProperty.numOfBedrooms ?? 0),
                        numOfBeds: String(fetchedProperty.numOfBeds ?? 0),
                        numOfBaths: String(fetchedProperty.numOfBaths ?? 0),
                        category: fetchedProperty.category ?? '',
                        isAvailable: fetchedProperty.isAvailable,
                    });
                }
            } catch {
                if (isMounted) {
                    setError('Nie udalo sie pobrac danych oferty.');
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

    if (!Number.isFinite(propertyNumericId) || propertyNumericId <= 0) {
        return <Navigate to="/host" replace state={{ activeSection: 'offers' }} />;
    }

    function handleFieldChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
        const { name, value } = event.target;

        setError(null);
        setForm((currentForm) => (currentForm ? { ...currentForm, [name]: value } : currentForm));
    }

    function handleStatusChange(event: ChangeEvent<HTMLInputElement>) {
        setError(null);
        setForm((currentForm) =>
            currentForm ? { ...currentForm, isAvailable: event.target.checked } : currentForm,
        );
    }

    function handleImageFilesChange(event: ChangeEvent<HTMLInputElement>) {
        setError(null);
        const newFiles = Array.from(event.target.files ?? []);
        setImageFiles((currentFiles) => [...currentFiles, ...newFiles]);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!form) {
            return;
        }

        const validationError = validateForm(form);

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);
            await updateProperty(propertyNumericId, {
                title: form.title.trim(),
                city: form.city.trim(),
                address: form.address.trim() || null,
                description: form.description.trim() || null,
                pricePerNight: Number.parseFloat(form.pricePerNight),
                isAvailable: form.isAvailable,
                maxGuests: Number.parseInt(form.maxGuests, 10),
                numOfBedrooms: Number.parseInt(form.numOfBedrooms, 10),
                numOfBeds: Number.parseInt(form.numOfBeds, 10),
                numOfBaths: Number.parseInt(form.numOfBaths, 10),
                category: form.category || null,
            });

            for (let index = 0; index < imageFiles.length; index++) {
                const isMain = selectedNewMainIndex !== null
                    ? index === selectedNewMainIndex
                    : (images.length === 0 && index === 0);

                await uploadPropertyImage(
                    propertyNumericId,
                    imageFiles[index],
                    isMain
                );
            }

            navigate('/host', { replace: true, state: { activeSection: 'offers' } });
        } catch {
            setError('Nie udalo sie zapisac zmian. Sprawdz dane oferty.');
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeleteSavedImage(imageId: number) {
        try {
            await deletePropertyImage(imageId);

            setImages((currentImages) =>
                currentImages.filter((img) => img.id !== imageId)
            );
        } catch {
            alert("Nie udało się usunąć zdjęcia z serwera.");
        }
    }

    async function handleSetMainImage(imageId: number) {
        try {
            await setMainPropertyImage(imageId);

            setImages((currentImages) =>
                currentImages.map((img) => ({
                    ...img,
                    isMain: img.id === imageId
                }))
            );
        } catch {
            alert("Nie udało się zmienić okładki.");
        }
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.createPage} aria-labelledby="edit-property-title">
                <section className={styles.formShell}>
                    <h1 id="edit-property-title">Edytuj oferte</h1>
                    <p>Dane sa wypelnione aktualnymi wartosciami. Nowy adres wpisz tylko, jesli zmieniasz lokalizacje.</p>

                    {isLoading ? <p className={styles.errorMessage}>Ladowanie oferty...</p> : null}
                    {!isLoading && error && !form ? <p className={styles.errorMessage}>{error}</p> : null}

                    {!isLoading && form && property ? (
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.fieldGrid}>
                                <label className={styles.wideField}>
                                    <span>Tytul</span>
                                    <input name="title" type="text" value={form.title} onChange={handleFieldChange} required />
                                </label>
                                <label className={styles.field}>
                                    <span>Miasto</span>
                                    <input name="city" type="text" value={form.city} onChange={handleFieldChange} required />
                                </label>
                                <label className={styles.field}>
                                    <span>Status</span>
                                    <label className={styles.checkboxField}>
                                        <input
                                            type="checkbox"
                                            checked={form.isAvailable}
                                            onChange={handleStatusChange}
                                        />
                                        Oferta aktywna
                                    </label>
                                </label>
                                <label className={styles.wideField}>
                                    <span>Nowy adres opcjonalnie</span>
                                    <input
                                        name="address"
                                        type="text"
                                        placeholder="Wpisz tylko jesli chcesz zmienic lokalizacje"
                                        value={form.address}
                                        onChange={handleFieldChange}
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span>Cena za noc</span>
                                    <input
                                        name="pricePerNight"
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        value={form.pricePerNight}
                                        onChange={handleFieldChange}
                                        required
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span>Maks. gosci</span>
                                    <input
                                        name="maxGuests"
                                        type="number"
                                        min="1"
                                        value={form.maxGuests}
                                        onChange={handleFieldChange}
                                        required
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span>Kategoria</span>
                                    <select name="category" value={form.category} onChange={handleFieldChange} required>
                                        <option value="">Wybierz kategorie</option>
                                        {categoryOptions.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className={styles.field}>
                                    <span>Sypialnie</span>
                                    <input
                                        name="numOfBedrooms"
                                        type="number"
                                        min="0"
                                        value={form.numOfBedrooms}
                                        onChange={handleFieldChange}
                                        required
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span>Lozka</span>
                                    <input
                                        name="numOfBeds"
                                        type="number"
                                        min="0"
                                        value={form.numOfBeds}
                                        onChange={handleFieldChange}
                                        required
                                    />
                                </label>
                                <label className={styles.field}>
                                    <span>Lazienki</span>
                                    <input
                                        name="numOfBaths"
                                        type="number"
                                        min="0"
                                        value={form.numOfBaths}
                                        onChange={handleFieldChange}
                                        required
                                    />
                                </label>
                                <label className={styles.wideField}>
                                    <span>Opis</span>
                                    <textarea name="description" value={form.description} onChange={handleFieldChange} />
                                </label>
                            </div>

                            {(images.length > 0 || imageFiles.length > 0) && (
                                <div className={styles.wideField}>
                                    <span>Obecne zdjęcia nieruchomości (Kliknij X aby usunąć z serwera)</span>
                                    <div className={styles.previewGrid}>

                                        {/* Zdjęcia zapisane na serwerze */}
                                        {images.map((img) => {
                                            const isCurrentMain = selectedNewMainIndex === null && img.isMain;

                                            return (
                                                <div key={img.id} className={styles.previewItem}>
                                                    <img src={img.imageUrl} alt="Zapisane zdjęcie" />

                                                    {isCurrentMain ? (
                                                        <span className={styles.mainBadge}>Okładka</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className={styles.setMainButton}
                                                            onClick={() => {
                                                                handleSetMainImage(img.id);
                                                                setSelectedNewMainIndex(null); // Resetujemy wybór z nowych plików
                                                            }}
                                                            title="Ustaw jako główną okładkę"
                                                        >
                                                            Zmień okładkę
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        className={styles.deleteButton}
                                                        onClick={() => handleDeleteSavedImage(img.id)}
                                                        title="Usuń to zdjęcie"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            );
                                        })}

                                        {imageFiles.map((file, index) => {
                                            const isNewMain = selectedNewMainIndex === index || (images.length === 0 && index === 0 && selectedNewMainIndex === null);

                                            return (
                                                <div key={`${file.name}-${index}`} className={styles.previewItem}>
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        alt={`Podgląd nowego zdjęcia ${index + 1}`}
                                                    />

                                                    {isNewMain ? (
                                                        <span className={styles.mainBadge}>Okładka</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className={styles.setMainButton}
                                                            onClick={() => setSelectedNewMainIndex(index)}
                                                            title="Ustaw jako główną okładkę"
                                                        >
                                                            Zmień okładkę
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        className={styles.deleteButton}
                                                        onClick={() => {
                                                            setImageFiles(current => current.filter((_, i) => i !== index));
                                                            // Aktualizacja indeksów po usunięciu elementu
                                                            if (selectedNewMainIndex === index) {
                                                                setSelectedNewMainIndex(null);
                                                            } else if (selectedNewMainIndex !== null && selectedNewMainIndex > index) {
                                                                setSelectedNewMainIndex(selectedNewMainIndex - 1);
                                                            }
                                                        }}
                                                        title="Usuń zdjęcie z wyboru"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            );
                                        })}

                                    </div>
                                </div>
                            )}

                            <label className={styles.wideField}>
                                <span>Dodaj nowe zdjecia</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    multiple
                                    onChange={handleImageFilesChange}
                                />
                            </label>

                            {error ? <p className={styles.errorMessage}>{error}</p> : null}

                            <div className={styles.actions}>
                                <Link to="/host" state={{ activeSection: 'offers' }}>
                                    Anuluj
                                </Link>
                                <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Zapisywanie...' : 'Zapisz zmiany'}
                                </button>
                            </div>
                        </form>
                    ) : null}
                </section>
            </main>
            <Footer />
        </div>
    );
}

function validateForm(form: PropertyForm) {
    if (!form.title.trim() || !form.city.trim()) {
        return 'Podaj tytul i miasto oferty.';
    }

    if (!form.category) {
        return 'Wybierz kategorie oferty.';
    }

    if (!isPositiveNumber(form.pricePerNight)) {
        return 'Cena za noc musi byc wieksza od zera.';
    }

    if (!isPositiveInteger(form.maxGuests)) {
        return 'Maksymalna liczba gosci musi byc wieksza od zera.';
    }

    if (![form.numOfBedrooms, form.numOfBeds, form.numOfBaths].every(isNonNegativeInteger)) {
        return 'Liczba sypialni, lozek i lazienek nie moze byc ujemna.';
    }

    return null;
}

function isPositiveNumber(value: string) {
    const parsedValue = Number.parseFloat(value);

    return Number.isFinite(parsedValue) && parsedValue > 0;
}

function isPositiveInteger(value: string) {
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue > 0;
}

function isNonNegativeInteger(value: string) {
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue >= 0;
}
