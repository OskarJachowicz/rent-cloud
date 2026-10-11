package bnabd.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangeEmailRequest(
        @NotBlank(message = "Obecne haslo jest wymagane")
        String oldPassword,

        @NotBlank(message = "Nowy adres email jest wymagany")
        @Email(message = "Email ma nieprawidlowy format")
        @Size(max = 255, message = "Email może mieć maksymalnie 255 znaków")
        String newEmail
) {}
