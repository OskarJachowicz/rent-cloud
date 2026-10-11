package bnabd.backend.dto;

import bnabd.backend.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminUpdateUserRequest(
        @NotBlank(message = "Nazwa uzytkownika jest wymagana")
        @Size(max = 100, message = "Nazwa użytkownika może mieć maksymalnie 100 znaków")
        String name,

        @NotBlank(message = "Email jest wymagany")
        @Email(message = "Email ma nieprawidlowy format")
        @Size(max = 255, message = "Email może mieć maksymalnie 255 znaków")
        String email,

        @NotNull(message = "Rola jest wymagana")
        Role role,

        @NotNull(message = "Status aktywnosci jest wymagany")
        Boolean isActive
) {}
