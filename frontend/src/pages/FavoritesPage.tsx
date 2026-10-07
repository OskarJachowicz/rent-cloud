import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { PropertyCard } from '../features/properties/components/DiscoverHome'; // Ważny import!
import type { PropertyListing } from '../features/properties/types';
import { userApi } from '../features/user/services/userApi';
import { getJwtToken } from '../lib/authToken';

export default function FavoritesPage() {
    const location = useLocation();
    const [favorites, setFavorites] = useState<PropertyListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!getJwtToken()) return;

        let isMounted = true;

        userApi.getFavorites()
            .then((data) => {
                if (isMounted) {
                    setFavorites(data);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setError('Nie udało się pobrać zapisanych miejsc. Sprawdź połączenie i spróbuj ponownie.');
                }
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const handleFavoriteToggle = (id: number, isFavorite: boolean) => {
        if (!isFavorite) {
            // Jeśli użytkownik odznaczy serduszko na tej stronie, natychmiast usuwamy element z listy
            setFavorites(prev => prev.filter(p => p.id !== id));
        }
    };

    if (!getJwtToken()) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return (
        <div className="page-shell" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header variant="app" />

            <main style={{ flex: 1, padding: '2rem 5%', maxWidth: '1400px', margin: '0 auto', width: '100%' }} aria-label="Ulubione">
                <h1 style={{ fontSize: '2rem', marginBottom: '2rem', fontWeight: 600 }}>Moje ulubione miejsca</h1>

                {isLoading ? (
                    <p role="status" aria-live="polite">Ładowanie zapisanych miejsc...</p>
                ) : error ? (
                    <div role="alert" style={{ padding: '1rem 1.25rem', border: '1px solid #f1b5b5', borderRadius: '0.75rem', background: '#fff2f2', color: '#9f1d1d' }}>
                        <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.1rem' }}>Nie udało się wczytać ulubionych</h2>
                        <p style={{ margin: 0 }}>{error}</p>
                        <button type="button" onClick={() => window.location.reload()} style={{ marginTop: '0.85rem' }}>
                            Spróbuj ponownie
                        </button>
                    </div>
                ) : favorites.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem 0', color: '#666' }}>
                        <h2>Nie masz jeszcze ulubionych miejsc</h2>
                        <p style={{ marginTop: '0.5rem' }}>Zapisz ulubione oferty klikając na serduszko podczas wyszukiwania.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '24px'
                    }}>
                        {favorites.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                isFavoriteInitial={true}
                                onFavoriteToggle={handleFavoriteToggle}
                            />
                        ))}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
