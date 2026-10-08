package bnabd.backend.controller;

import bnabd.backend.dto.CreatePropertyRequest;
import bnabd.backend.dto.PropertyDto;
import bnabd.backend.dto.UpdatePropertyRequest;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.PropertyCategory;
import bnabd.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;

import java.security.Principal;
import java.time.LocalDate;
import java.math.BigDecimal;

import jakarta.validation.Valid;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.PositiveOrZero;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
@Validated
public class PropertyController {

    private final PropertyService propertyService;

    @GetMapping("/search")
    public ResponseEntity<Page<PropertyDto>> searchProperties(
            @RequestParam(required = false) @Min(value = 1, message = "Minimalna liczba gości to 1") Integer minGuests,
            @RequestParam(required = false) @PositiveOrZero(message = "Cena minimalna nie może być ujemna") BigDecimal minPrice,
            @RequestParam(required = false) @PositiveOrZero(message = "Cena maksymalna nie może być ujemna") BigDecimal maxPrice,
            @RequestParam(required = false) @PositiveOrZero(message = "Minimalna liczba sypialni nie może być ujemna") Integer minBedrooms,
            @RequestParam(required = false) @PositiveOrZero(message = "Minimalna liczba łóżek nie może być ujemna") Integer minBeds,
            @RequestParam(required = false) @PositiveOrZero(message = "Minimalna liczba łazienek nie może być ujemna") Integer minBaths,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Boolean isAvailable,
            @RequestParam(required = false) @Min(value = 1) @Max(value = 5) Double minRating,
            @RequestParam(required = false) PropertyCategory category, // <--- DODANY PARAMETR
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String sortBy,
            @ParameterObject @PageableDefault(size = 9) Pageable pageable) {
        Page<PropertyDto> properties = propertyService.getFilteredProperties(
                minGuests,
                minPrice,
                maxPrice,
                minBedrooms,
                minBeds,
                minBaths,
                q,
                city,
                isAvailable,
                minRating,
                startDate,
                endDate,
                category,
                sortBy,
                pageable);
        return ResponseEntity.ok(properties);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PropertyDto> getProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getPropertyById(id));
    }

    @PostMapping
    public ResponseEntity<PropertyDto> createProperty(@Valid @RequestBody CreatePropertyRequest propertyDto, Principal principal) {
        String email = principal.getName();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.createProperty(propertyDto, email));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PropertyDto> updateProperty(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePropertyRequest propertyDto,
            Principal principal) {
        return ResponseEntity.ok(propertyService.updateProperty(id, propertyDto, principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProperty(@PathVariable Long id, Principal principal) {
        propertyService.deleteProperty(id, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
