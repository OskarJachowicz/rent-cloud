package bnabd.backend.dto;

import bnabd.backend.entity.PropertyCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreatePropertyRequest(
        @NotBlank(message = "Tytul oferty jest wymagany")
        @Size(max = 255, message = "Tytuł może mieć maksymalnie 255 znaków")
        String title,
        String description,

        @NotNull(message = "Cena za noc jest wymagana")
        @DecimalMin(value = "0.01", message = "Cena za noc musi wynosić co najmniej 0,01")
        BigDecimal pricePerNight,

        @NotBlank(message = "Adres jest wymagany")
        @Size(max = 500, message = "Adres może mieć maksymalnie 500 znaków")
        String address,

        Boolean isAvailable,

        @NotNull(message = "Maksymalna liczba gości jest wymagana")
        @Min(value = 1, message = "Maksymalna liczba gosci to minimum 1 osoba")
        Integer maxGuests,

        @Min(value = 0, message = "Liczba sypialni nie moze byc ujemna")
        Integer numOfBedrooms,

        @Min(value = 0, message = "Liczba lozek nie moze byc ujemna")
        Integer numOfBeds,

        @Min(value = 0, message = "Liczba lazienek nie moze byc ujemna")
        Integer numOfBaths,

        @NotBlank(message = "Miasto jest wymagane")
        @Size(max = 100, message = "Miasto może mieć maksymalnie 100 znaków")
        String city,

        PropertyCategory category
) {}
