package bnabd.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Imię nie może być puste")
        @Size(min = 2, max = 50, message = "Imię musi mieć od 2 do 50 znaków")
        String name
) {}