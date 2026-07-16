package bnabd.backend.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MessageDto(
        Long id,
        Long senderId,

        @NotNull(message = "Odbiorca jest wymagany")
        Long receiverId,

        @NotNull(message = "Identyfikator nieruchomości jest wymagany")
        Long propertyId,

        @NotBlank(message = "Treść wiadomości nie może być pusta")
        @Size(max = 1000, message = "Wiadomość może mieć maksymalnie 1000 znaków")
        String content,
        LocalDateTime sentAt
) {}