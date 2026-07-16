package bnabd.backend.dto;

import java.math.BigDecimal;

public record GeocodingResult(
        BigDecimal latitude,
        BigDecimal longitude
) {}
