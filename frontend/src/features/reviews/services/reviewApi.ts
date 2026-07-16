import api from '../../../lib/axios';

export type ReviewDto = {
    id: number;
    propertyId: number;
    clientId: number;
    reviewerName: string;
    createdAt: string;
    cleanlinessRating: number;
    communicationRating: number;
    locationRating: number;
    valueRating: number;
    overallRating: number;
    comment: string;
};

export type CreateReviewRequest = {
    propertyId: number;
    cleanlinessRating: number;
    communicationRating: number;
    locationRating: number;
    valueRating: number;
    comment: string;
};

export async function getMyReviews() {
    const response = await api.get<ReviewDto[]>('/reviews/my');
    return response.data;
}

export async function createReview(data: CreateReviewRequest) {
    const response = await api.post<ReviewDto>('/reviews', data);
    return response.data;
}

export async function getPropertyReviews(propertyId: number) {
    const response = await api.get<ReviewDto[]>(`/reviews/property/${propertyId}`);
    return response.data;
}