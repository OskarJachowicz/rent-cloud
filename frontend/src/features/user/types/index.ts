export type UserProfile = {
    id: number;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
};

export type UpdateProfileRequest = {
    name: string;
};

export type ChangePasswordRequest = {
    oldPassword: string;
    newPassword: string;
};

export type ChangeEmailRequest = {
    oldPassword: string;
    newEmail: string;
};

export type ChangeEmailResponse = {
    user: UserProfile;
    token: string;
};

export type HostRoleRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type HostRoleRequest = {
    id: number;
    userId: number;
    userName: string;
    userEmail: string;
    status: HostRoleRequestStatus;
    createdAt: string;
    reviewedAt: string | null;
};
