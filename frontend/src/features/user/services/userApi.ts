import api from '../../../lib/axios';
import type {
    ChangeEmailRequest,
    ChangeEmailResponse,
    ChangePasswordRequest,
    HostRoleRequest,
    UpdateProfileRequest,
    UserProfile,
} from '../types';
import type { PropertyDto } from '../../properties/types';
import { mapPropertyDtoToListing } from '../../properties/services/propertyApi';
import { setJwtToken } from '../../../lib/authToken';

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
        const response = await api.put<ChangeEmailResponse>('/users/me/email', data);
        setJwtToken(response.data.token);
        return response.data.user;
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
        const response = await api.get<PropertyDto[]>('/users/me/favorites');
        return response.data.map(mapPropertyDtoToListing);
    },

    async addFavorite(propertyId: number) {
        await api.post(`/users/me/favorites/${propertyId}`);
    },

    async removeFavorite(propertyId: number) {
        await api.delete(`/users/me/favorites/${propertyId}`);
    }
};
