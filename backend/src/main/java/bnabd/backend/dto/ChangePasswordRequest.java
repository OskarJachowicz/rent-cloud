package bnabd.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank(message = "Obecne hasło jest wymagane")
        String oldPassword,

        @NotBlank(message = "Nowe hasło jest wymagane")
        @Size(min = 6, message = "Nowe hasło musi mieć minimum 6 znaków")
        String newPassword
) {}