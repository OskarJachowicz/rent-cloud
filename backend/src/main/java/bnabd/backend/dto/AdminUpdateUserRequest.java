package bnabd.backend.dto;

import bnabd.backend.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AdminUpdateUserRequest(
        @NotBlank(message = "Nazwa uzytkownika jest wymagana")
        String name,

        @NotBlank(message = "Email jest wymagany")
        @Email(message = "Email ma nieprawidlowy format")
        String email,

        @NotNull(message = "Rola jest wymagana")
        Role role,

        @NotNull(message = "Status aktywnosci jest wymagany")
        Boolean isActive
) {}
