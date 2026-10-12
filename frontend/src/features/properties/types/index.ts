import type { IconType } from 'react-icons';

export type PropertyCategory = {
    id: string;
    label: string;
    icon: IconType;
};

export type PropertyListing = {
    id: number;
    title: string;
    city: string;
    highlight: string;
    pricePerNight: number;
    rating: number;
    maxGuests: number;
    numOfBedrooms: number;
    numOfBeds: number;
    numOfBaths: number;
    isAvailable: boolean;
    imageUrl?: string;
    category?: string;
};

export type PropertyDto = {
    id: number;
    hostId: number;
    title: string;
    description: string | null;
    pricePerNight: number | string;
    locationLat: number | string | null;
    locationLng: number | string | null;
    isAvailable: boolean;
    maxGuests: number;
    numOfBedrooms: number;
    numOfBeds: number;
    numOfBaths: number;
    city: string;
    averageRating: number | null;
    mainImageUrl: string | null;
    category?: string;
    hostName: string | null;
};

export type PropertyImageDto = {
    id: number;
    propertyId: number;
    imageUrl: string;
    isMain: boolean | null;
};

export type PageResponse<T> = {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
};
