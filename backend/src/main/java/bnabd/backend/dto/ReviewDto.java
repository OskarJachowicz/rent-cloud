package bnabd.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;

public record ReviewDto(
        Long id,
        Long propertyId,
        Long clientId,
        String reviewerName,
        LocalDateTime createdAt,

        @Min(value = 1, message = "Ocena musi wynosić minimum 1")
        @Max(value = 5, message = "Ocena może wynosić maksymalnie 5")
        Integer cleanlinessRating,

        @Min(value = 1, message = "Ocena musi wynosić minimum 1")
        @Max(value = 5, message = "Ocena może wynosić maksymalnie 5")
        Integer communicationRating,

        @Min(value = 1, message = "Ocena musi wynosić minimum 1")
        @Max(value = 5, message = "Ocena może wynosić maksymalnie 5")
        Integer locationRating,

        @Min(value = 1, message = "Ocena musi wynosić minimum 1")
        @Max(value = 5, message = "Ocena może wynosić maksymalnie 5")
        Integer valueRating,

        Double overallRating,
        String comment
) {}