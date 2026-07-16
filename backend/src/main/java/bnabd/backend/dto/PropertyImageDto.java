package bnabd.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record PropertyImageDto(
        Long id,
        Long propertyId,

        @NotBlank(message = "Adres URL zdjęcia nie może być pusty")
        String imageUrl,
        Boolean isMain
) {}