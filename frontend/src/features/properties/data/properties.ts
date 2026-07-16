import type { PropertyCategory } from '../types';

export const propertyCategories: PropertyCategory[] = [
    { id: 'all', label: 'Wszystkie', icon: '○' },
    /*{ id: 'TOP_RATED', label: 'Najwyżej oceniane', icon: '★' },*/
    { id: 'APARTMENT', label: 'Apartamenty', icon: '⌂' },
    { id: 'LUXURY', label: 'Luksusowe', icon: '◆' },
    { id: 'CITY_CENTER', label: 'Centrum', icon: '◎' },
    { id: 'WORK_FRIENDLY', label: 'Przyjazne do pracy', icon: '⌨' },
    { id: 'POOL', label: 'Basen', icon: '≋' },
];

// Lista dla formularzy, która ukrywa wirtualne kategorie (najwyżej oceniane)
export const formCategories = propertyCategories.filter(
    (cat) => cat.id !== 'all' && cat.id !== 'TOP_RATED'
);