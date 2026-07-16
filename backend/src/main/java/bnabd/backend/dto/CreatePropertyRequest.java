package bnabd.backend.dto;

import bnabd.backend.entity.PropertyCategory;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record CreatePropertyRequest(
        @NotBlank(message = "Tytul oferty jest wymagany")
        String title,
        String description,

        @Positive(message = "Cena za noc musi byc wieksza od zera")
        BigDecimal pricePerNight,

        @NotBlank(message = "Adres jest wymagany")
        String address,

        Boolean isAvailable,

        @Min(value = 1, message = "Maksymalna liczba gosci to minimum 1 osoba")
        Integer maxGuests,

        @Min(value = 0, message = "Liczba sypialni nie moze byc ujemna")
        Integer numOfBedrooms,

        @Min(value = 0, message = "Liczba lozek nie moze byc ujemna")
        Integer numOfBeds,

        @Min(value = 0, message = "Liczba lazienek nie moze byc ujemna")
        Integer numOfBaths,

        @NotBlank(message = "Miasto jest wymagane")
        String city,

        PropertyCategory category
) {}
