import api from '../../../lib/axios';
import type { PageResponse, PropertyDto, PropertyImageDto, PropertyListing } from '../types';

type SearchPropertiesParams = {
    page?: number;
    size?: number;
    q?: string;
    sortBy?: 'rating-asc' | 'rating-desc' | 'price-asc' | 'price-desc';
    city?: string;
    minGuests?: number;
    minPrice?: number;
    maxPrice?: number;
    minBedrooms?: number;
    minBeds?: number;
    minBaths?: number;
    startDate?: string;
    endDate?: string;
    isAvailable?: boolean;
    category?: string;
};

export type CreatePropertyRequest = {
    title: string;
    description: string | null;
    pricePerNight: number;
    address: string;
    isAvailable: boolean;
    maxGuests: number;
    numOfBedrooms: number;
    numOfBeds: number;
    numOfBaths: number;
    city: string;
    category: string | null;
};

export type UpdatePropertyRequest = {
    title: string;
    description: string | null;
    pricePerNight: number;
    address: string | null;
    isAvailable: boolean;
    maxGuests: number;
    numOfBedrooms: number;
    numOfBeds: number;
    numOfBaths: number;
    city: string;
    category: string | null;
};

export type CreatePropertyImageRequest = {
    imageUrl: string;
    isMain: boolean;
};

export async function getProperties(params: SearchPropertiesParams = {}) {
    const response = await api.get<PageResponse<PropertyDto>>('/properties/search', {
        params: {
            page: params.page ?? 0,
            size: params.size ?? 9,
            q: params.q?.trim() || undefined,
            sortBy: params.sortBy || undefined,
            city: params.city || undefined,
            minGuests: params.minGuests || undefined,
            minPrice: params.minPrice ?? undefined,
            maxPrice: params.maxPrice ?? undefined,
            minBedrooms: params.minBedrooms ?? undefined,
            minBeds: params.minBeds ?? undefined,
            minBaths: params.minBaths ?? undefined,
            startDate: params.startDate || undefined,
            endDate: params.endDate || undefined,
            isAvailable: params.isAvailable ?? undefined,
            category: params.category || undefined,
        },
    });

    return {
        ...response.data,
        content: response.data.content.map(mapPropertyDtoToListing),
    };
}

export async function getPropertyById(propertyId: number) {
    const response = await api.get<PropertyDto>(`/properties/${propertyId}`);

    return response.data;
}

export async function getPropertyImages(propertyId: number) {
    const response = await api.get<PropertyImageDto[]>(`/properties/${propertyId}/images`);

    return response.data;
}

export async function getHostProperties() {
    const response = await api.get<PropertyDto[]>('/host/properties');

    return response.data;
}

export async function createProperty(data: CreatePropertyRequest) {
    const response = await api.post<PropertyDto>('/properties', data);

    return response.data;
}

export async function updateProperty(propertyId: number, data: UpdatePropertyRequest) {
    const response = await api.put<PropertyDto>(`/properties/${propertyId}`, data);

    return response.data;
}

export async function deleteProperty(propertyId: number) {
    await api.delete(`/properties/${propertyId}`);
}

export async function addPropertyImage(propertyId: number, data: CreatePropertyImageRequest) {
    const response = await api.post<PropertyImageDto>(`/properties/${propertyId}/images`, {
        id: null,
        propertyId,
        ...data,
    });

    return response.data;
}

export async function uploadPropertyImage(propertyId: number, file: File, isMain: boolean) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isMain', String(isMain));

    const response = await api.post<PropertyImageDto>(`/properties/${propertyId}/images/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

export function mapPropertyDtoToListing(property: PropertyDto): PropertyListing {
    const price =
        typeof property.pricePerNight === 'number'
            ? property.pricePerNight
            : Number.parseFloat(property.pricePerNight);

    return {
        id: property.id,
        title: property.title,
        city: property.city,
        highlight: property.description || `Do ${property.maxGuests} gości`,
        pricePerNight: Number.isFinite(price) ? price : 0,
        rating: property.averageRating ?? 0,
        maxGuests: property.maxGuests,
        numOfBedrooms: property.numOfBedrooms,
        numOfBeds: property.numOfBeds,
        numOfBaths: property.numOfBaths,
        isAvailable: property.isAvailable,
        imageUrl: property.mainImageUrl ?? undefined,
        category: property.category
    };
}

export async function deletePropertyImage(imageId: number) {
    await api.delete(`/properties/images/${imageId}`);
}

export async function setMainPropertyImage(imageId: number) {
    await api.put(`/properties/images/${imageId}/set-main`);
}
