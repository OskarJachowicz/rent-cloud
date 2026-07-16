import api from '../../../lib/axios';
import type {
    ChangeEmailRequest,
    ChangePasswordRequest,
    HostRoleRequest,
    UpdateProfileRequest,
    UserProfile,
} from '../types';
import type { PropertyListing } from '../../properties/types';

export const userApi = {
    async getCurrentUser() {
        const response = await api.get<UserProfile>('/users/me');
        return response.data;
    },

    async updateProfile(data: UpdateProfileRequest) {
        const response = await api.put<UserProfile>('/users/me', data);
        return response.data;
    },

    async changePassword(data: ChangePasswordRequest) {
        await api.put('/users/me/password', data);
    },

    async changeEmail(data: ChangeEmailRequest) {
        const response = await api.put<UserProfile>('/users/me/email', data);
        return response.data;
    },

    async requestHostRole() {
        const response = await api.post<HostRoleRequest>('/users/me/host-role-request');
        return response.data;
    },

    async getHostRoleRequests() {
        const response = await api.get<HostRoleRequest[]>('/users/me/host-role-requests');
        return response.data;
    },

    // API ulubionych
    async getFavorites() {
        const response = await api.get<PropertyListing[]>('/users/me/favorites');
        return response.data;
    },

    async addFavorite(propertyId: number) {
        await api.post(`/users/me/favorites/${propertyId}`);
    },

    async removeFavorite(propertyId: number) {
        await api.delete(`/users/me/favorites/${propertyId}`);
    }
};
