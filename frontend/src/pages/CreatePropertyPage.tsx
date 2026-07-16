import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { useDropzone } from 'react-dropzone';
import { Link, useNavigate } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { propertyCategories } from '../features/properties/data/properties';
import { createProperty, uploadPropertyImage } from '../features/properties/services/propertyApi';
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
};

const initialForm: PropertyForm = {
    title: '',
    city: '',
    address: '',
    description: '',
    pricePerNight: '',
    maxGuests: '1',
    numOfBedrooms: '0',
    numOfBeds: '0',
    numOfBaths: '0',
    category: '',
};

const categoryOptions = propertyCategories.filter((category) => category.id !== 'all' && category.id !== 'TOP_RATED');

export default function CreatePropertyPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState<PropertyForm>(initialForm);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [selectedMainIndex, setSelectedMainIndex] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleFieldChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
        const { name, value } = event.target;
        setError(null);
        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    const onDrop = useCallback((acceptedFiles: File[]) => {
        setError(null);
        setImageFiles((currentFiles) => [...currentFiles, ...acceptedFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
        },
    });

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const validationError = validateForm(form, imageFiles);

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);
            const createdProperty = await createProperty({
                title: form.title.trim(),
                city: form.city.trim(),
                address: form.address.trim(),
                description: form.description.trim() || null,
                pricePerNight: Number.parseFloat(form.pricePerNight),
                isAvailable: true,
                maxGuests: Number.parseInt(form.maxGuests, 10),
                numOfBedrooms: Number.parseInt(form.numOfBedrooms, 10),
                numOfBeds: Number.parseInt(form.numOfBeds, 10),
                numOfBaths: Number.parseInt(form.numOfBaths, 10),
                category: form.category || null,
            });

            for (let index = 0; index < imageFiles.length; index++) {
                const isMain = index === selectedMainIndex;
                await uploadPropertyImage(createdProperty.id, imageFiles[index], isMain);
            }

            navigate('/host', { replace: true, state: { activeSection: 'offers' } });
        } catch {
            setError('Nie udalo sie utworzyc oferty. Sprawdz adres, dane oferty i pliki zdjec.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.createPage} aria-labelledby="create-property-title">
                <section className={styles.formShell}>
                    <h1 id="create-property-title">Dodaj oferte</h1>
                    <p>Uzupelnij dane nieruchomosci.</p>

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
                            <label className={styles.wideField}>
                                <span>Adres</span>
                                <input
                                    name="address"
                                    type="text"
                                    placeholder="Ulica, numer, miasto, kraj"
                                    value={form.address}
                                    onChange={handleFieldChange}
                                    required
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

                        <div className={styles.wideField}>
                            <span>Zdjecia (przeciagnij i upusc pliki lub kliknij)</span>
                            <div
                                {...getRootProps()}
                                className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''}`}
                            >
                                <input {...getInputProps()} />
                                {isDragActive ? (
                                    <p>Upusc zdjecia tutaj...</p>
                                ) : (
                                    <p>Przeciagnij i upusc pliki JPG/PNG tutaj albo kliknij, aby wybrac z dysku</p>
                                )}
                            </div>

                            {imageFiles.length > 0 && (
                                <div className={styles.previewGrid}>
                                    {imageFiles.map((file, index) => {
                                        const isMain = index === selectedMainIndex;

                                        return (
                                            <div key={`${file.name}-${index}`} className={styles.previewItem}>
                                                <img
                                                    src={URL.createObjectURL(file)}
                                                    alt={`preview ${index}`}
                                                />
                                                {isMain ? (
                                                    <span className={styles.mainBadge}>Okładka</span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className={styles.setMainButton}
                                                        onClick={() => setSelectedMainIndex(index)}
                                                        title="Ustaw jako główną okładkę"
                                                    >
                                                        Zmień okładkę
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    className={styles.deleteButton}
                                                    onClick={() => {
                                                        setImageFiles((current) => current.filter((_, i) => i !== index));
                                                        if (selectedMainIndex === index) {
                                                            setSelectedMainIndex(0);
                                                        } else if (selectedMainIndex > index) {
                                                            setSelectedMainIndex(selectedMainIndex - 1);
                                                        }
                                                    }}
                                                    title="Usuń zdjęcie"
                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {error ? <p className={styles.errorMessage}>{error}</p> : null}

                        <div className={styles.actions}>
                            <Link to="/host" state={{ activeSection: 'offers' }}>
                                Anuluj
                            </Link>
                            <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Zapisywanie...' : 'Dodaj oferte'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
            <Footer />
        </div>
    );
}

function validateForm(form: PropertyForm, imageFiles: File[]) {
    if (!form.title.trim() || !form.city.trim() || !form.address.trim()) {
        return 'Podaj tytul, miasto i adres oferty.';
    }

    if (!form.category) {
        return 'Wybierz kategorie oferty.';
    }

    if (imageFiles.length === 0) {
        return 'Dodaj przynajmniej jedno zdjecie oferty.';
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