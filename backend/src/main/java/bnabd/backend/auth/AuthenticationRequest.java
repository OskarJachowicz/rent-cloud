package bnabd.backend.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthenticationRequest {
    @NotBlank(message = "Adres e-mail jest wymagany")
    @Email(message = "Podany adres e-mail jest niepoprawny")
    String email;

    @NotBlank(message = "Hasło jest wymagane")
    String password;
}
