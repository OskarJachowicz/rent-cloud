package bnabd.backend.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    @NotBlank(message = "Imię nie może być puste")
    private String name;

    @NotBlank(message = "Adres e-mail nie może być pusty")
    @Email(message = "Podany adres e-mail jest niepoprawny")
    private String email;

    @NotBlank(message = "Hasło nie może być puste")
    @Size(min = 6, message = "Hasło must mieć minimum 6 znaków")
    private String password;
}
