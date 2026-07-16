package bnabd.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ChangeEmailRequest(
        @NotBlank(message = "Obecne haslo jest wymagane")
        String oldPassword,

        @NotBlank(message = "Nowy adres email jest wymagany")
        @Email(message = "Email ma nieprawidlowy format")
        String newEmail
) {}
