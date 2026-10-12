import { FiAward, FiBriefcase, FiDroplet, FiGrid, FiHome, FiMapPin } from 'react-icons/fi';

import type { PropertyCategory } from '../types';

export const propertyCategories: PropertyCategory[] = [
    { id: 'all', label: 'Wszystkie', icon: FiGrid },
    /*{ id: 'TOP_RATED', label: 'Najwyżej oceniane', icon: '★' },*/
    { id: 'APARTMENT', label: 'Apartamenty', icon: FiHome },
    { id: 'LUXURY', label: 'Luksusowe', icon: FiAward },
    { id: 'CITY_CENTER', label: 'Centrum', icon: FiMapPin },
    { id: 'WORK_FRIENDLY', label: 'Przyjazne do pracy', icon: FiBriefcase },
    { id: 'POOL', label: 'Basen', icon: FiDroplet },
];

// Lista dla formularzy, która ukrywa wirtualne kategorie (najwyżej oceniane)
export const formCategories = propertyCategories.filter(
    (cat) => cat.id !== 'all' && cat.id !== 'TOP_RATED'
);
