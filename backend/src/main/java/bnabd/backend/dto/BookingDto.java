package bnabd.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record BookingDto(
        Long id,

        @NotNull(message = "Identyfikator nieruchomości jest wymagany")
        Long propertyId,
        Long clientId,

        @NotNull(message = "Data rozpoczęcia rezerwacji jest wymagana")
        @FutureOrPresent(message = "Data rozpoczęcia nie może być z przeszłości")
        LocalDate startDate,

        @NotNull(message = "Data zakończenia rezerwacji jest wymagana")
        @Future(message = "Data zakończenia musi być w przyszłości")
        LocalDate endDate,

        @NotNull(message = "Liczba gości jest wymagana")
        @Min(value = 1, message = "Rezerwacja musi obejmować co najmniej jednego gościa")
        Integer guestCount,

        BigDecimal totalPrice,
        String status
) {}
