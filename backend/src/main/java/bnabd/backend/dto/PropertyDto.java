package bnabd.backend.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotBlank;
import bnabd.backend.entity.PropertyCategory;

public record PropertyDto(
        Long id,
        Long hostId,

        @NotBlank(message = "Tytuł oferty jest wymagany")
        String title,
        String description,

        @Positive(message = "Cena za noc musi być większa od zera")
        BigDecimal pricePerNight,
        BigDecimal locationLat,
        BigDecimal locationLng,
        Boolean isAvailable,

        @Min(value = 1, message = "Maksymalna liczba gości to minimum 1 osoba")
        Integer maxGuests,

        @Min(value = 0, message = "Liczba sypialni nie moze byc ujemna")
        Integer numOfBedrooms,

        @Min(value = 0, message = "Liczba lozek nie moze byc ujemna")
        Integer numOfBeds,

        @Min(value = 0, message = "Liczba lazienek nie moze byc ujemna")
        Integer numOfBaths,

        @NotBlank(message = "Miasto jest wymagane")
        String city,

        Double averageRating,
        String mainImageUrl,
        PropertyCategory category
) {}
