import api from '../../../lib/axios';
import type { PageResponse, PropertyDto } from '../../properties/types';
import type { HostRoleRequest, UserProfile } from '../../user/types';

export type AdminUpdateUserRequest = {
    name: string;
    email: string;
    role: string;
    isActive: boolean;
};

export const adminApi = {
    async getUsers() {
        const response = await api.get<UserProfile[]>('/admin/users');

        return response.data;
    },

    async updateUser(userId: number, data: AdminUpdateUserRequest) {
        const response = await api.put<UserProfile>(`/admin/users/${userId}`, data);

        return response.data;
    },

    async deleteUser(userId: number) {
        await api.delete(`/admin/users/${userId}`);
    },

    async getHostRoleRequests() {
        const response = await api.get<HostRoleRequest[]>('/admin/host-role-requests');

        return response.data;
    },

    async approveHostRoleRequest(requestId: number) {
        const response = await api.post<HostRoleRequest>(`/admin/host-role-requests/${requestId}/approve`);

        return response.data;
    },

    async rejectHostRoleRequest(requestId: number) {
        const response = await api.post<HostRoleRequest>(`/admin/host-role-requests/${requestId}/reject`);

        return response.data;
    },

    async getProperties() {
        const response = await api.get<PageResponse<PropertyDto>>('/properties/search', {
            params: {
                page: 0,
                size: 1000,
            },
        });

        return response.data.content;
    },

    async updatePropertyStatus(property: PropertyDto, isAvailable: boolean) {
        const response = await api.put<PropertyDto>(`/properties/${property.id}`, {
            title: property.title,
            description: property.description,
            pricePerNight: property.pricePerNight,
            address: null,
            isAvailable,
            maxGuests: property.maxGuests,
            numOfBedrooms: property.numOfBedrooms,
            numOfBeds: property.numOfBeds,
            numOfBaths: property.numOfBaths,
            city: property.city,
        });

        return response.data;
    },

    async deleteProperty(propertyId: number) {
        await api.delete(`/properties/${propertyId}`);
    },
};
