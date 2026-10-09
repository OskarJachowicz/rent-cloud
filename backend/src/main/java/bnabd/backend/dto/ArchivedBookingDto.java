package bnabd.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ArchivedBookingDto(
        Long id,
        Long propertyId,
        Long userId,
        String propertyTitle,
        LocalDate startDate,
        LocalDate endDate,
        Integer guestCount,
        BigDecimal totalPrice,
        String status,
        LocalDateTime archivedAt
) {}
