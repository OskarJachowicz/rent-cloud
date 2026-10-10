import api from '../../../lib/axios';

export type CreateBookingRequest = {
    propertyId: number;
    startDate: string;
    endDate: string;
    guestCount: number;
};

export type BookingDto = {
    id: number;
    propertyId: number;
    clientId: number;
    startDate: string;
    endDate: string;
    guestCount: number;
    totalPrice: number | string;
    status: string;
};

export type BookingCalendarDto = {
    startDate: string;
    endDate: string;
    status: string;
};

export async function createBooking(data: CreateBookingRequest) {
    const response = await api.post<BookingDto>('/bookings', {
        id: null,
        propertyId: data.propertyId,
        clientId: null,
        startDate: data.startDate,
        endDate: data.endDate,
        guestCount: data.guestCount,
        totalPrice: null,
        status: null,
    });

    return response.data;
}

export async function getMyBookings() {
    const response = await api.get<BookingDto[]>('/bookings/my-bookings');

    return response.data;
}

export async function getPropertyBookings(propertyId: number) {
    const response = await api.get<BookingCalendarDto[]>(`/bookings/property/${propertyId}`);

    return response.data;
}

export async function getPropertyReservations(propertyId: number) {
    const response = await api.get<BookingDto[]>(`/bookings/property/${propertyId}/reservations`);

    return response.data;
}

export async function confirmBooking(bookingId: number) {
    const response = await api.patch<BookingDto>(`/bookings/${bookingId}/confirm`);

    return response.data;
}

export async function rejectBooking(bookingId: number) {
    const response = await api.patch<BookingDto>(`/bookings/${bookingId}/reject`);

    return response.data;
}

export type ArchivedBookingDto = {
    id: number;
    propertyId: number;
    propertyTitle: string;
    startDate: string;
    endDate: string;
    guestCount: number;
    totalPrice: number;
    status: string;
};

export async function getMyArchivedBookings() {
    const response = await api.get<ArchivedBookingDto[]>('/bookings/me/archived');
    return response.data;
}
