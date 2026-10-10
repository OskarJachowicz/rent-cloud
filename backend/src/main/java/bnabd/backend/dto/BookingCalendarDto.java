package bnabd.backend.dto;

import java.time.LocalDate;

public record BookingCalendarDto(
        LocalDate startDate,
        LocalDate endDate,
        String status
) {}
