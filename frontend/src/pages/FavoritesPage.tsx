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

    useEffect(() => {
        if (!getJwtToken()) return;

        let isMounted = true;

        userApi.getFavorites()
            .then((data) => {
                if (isMounted) {
                    setFavorites(data);
                }
            })
            .catch((err) => console.error("Nie udało się pobrać ulubionych", err))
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
                    <p>Ładowanie zapisanych miejsc...</p>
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