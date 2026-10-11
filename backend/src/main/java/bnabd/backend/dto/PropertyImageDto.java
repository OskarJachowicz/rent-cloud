package bnabd.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PropertyImageDto(
        Long id,
        Long propertyId,

        @NotBlank(message = "Adres URL zdjęcia nie może być pusty")
        @Size(max = 512, message = "Adres URL zdjęcia może mieć maksymalnie 512 znaków")
        String imageUrl,
        Boolean isMain
) {}
