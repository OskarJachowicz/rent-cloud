package bnabd.backend.service;

import bnabd.backend.dto.CreatePropertyRequest;
import bnabd.backend.dto.GeocodingResult;
import bnabd.backend.dto.PropertyDto;
import bnabd.backend.dto.UpdatePropertyRequest;
import bnabd.backend.entity.Booking;
import bnabd.backend.entity.BookingStatus;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.Role;
import bnabd.backend.entity.User;
import bnabd.backend.repository.BookingRepository;
import bnabd.backend.repository.PropertyImageRepository;
import bnabd.backend.repository.PropertyRepository;
import bnabd.backend.repository.UserRepository;
import bnabd.backend.repository.ReviewRepository;
import bnabd.backend.repository.PropertyRatingSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import bnabd.backend.entity.PropertyCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final PropertyImageService propertyImageService;
    private final BookingRepository bookingRepository;
    private final NominatimGeocodingService nominatimGeocodingService;

    public PropertyDto getPropertyById(Long id) {
        return propertyRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono mieszkania o ID: " + id));
    }

    public List<PropertyDto> getPropertiesByHostEmail(String email) {
        User host = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika o emailu: " + email));

        if (host.getRole() != Role.HOST) {
            throw new IllegalArgumentException("Tylko gospodarz moze pobrac swoje oferty.");
        }

        return mapToDtos(propertyRepository.findAllByHostId(host.getId()));
    }

    public PropertyDto createProperty(PropertyDto propertyDto, String email) {
        User host = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika o emailu: " + email));

        Property property = new Property();
        property.setHost(host);
        updateEntityFromDto(property, propertyDto);

        return mapToDto(propertyRepository.save(property));
    }

    public PropertyDto updateProperty(Long id, PropertyDto propertyDto) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono"));
        updateEntityFromDto(property, propertyDto);

        return mapToDto(propertyRepository.save(property));
    }

    public PropertyDto updateProperty(Long id, UpdatePropertyRequest request, String email) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomosci"));

        checkPropertyManagementPermission(property, email);

        property.setTitle(request.title().trim());
        property.setDescription(request.description());
        property.setPricePerNight(request.pricePerNight());
        if (request.isAvailable() != null) {
            property.setIsAvailable(request.isAvailable());
        }
        property.setMaxGuests(request.maxGuests());
        property.setNumOfBedrooms(defaultToZero(request.numOfBedrooms()));
        property.setNumOfBeds(defaultToZero(request.numOfBeds()));
        property.setNumOfBaths(defaultToZero(request.numOfBaths()));
        property.setCity(request.city().trim());
        property.setCategory(request.category());

        if (request.address() != null && !request.address().trim().isEmpty()) {
            GeocodingResult location = nominatimGeocodingService.geocode(request.address().trim());

            property.setLocationLat(location.latitude());
            property.setLocationLng(location.longitude());
        }

        return mapToDto(propertyRepository.save(property));
    }

    public PropertyDto createProperty(CreatePropertyRequest request, String email) {
        User host = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika o emailu: " + email));
        GeocodingResult location = nominatimGeocodingService.geocode(request.address().trim());

        Property property = new Property();
        property.setHost(host);
        property.setTitle(request.title().trim());
        property.setDescription(request.description());
        property.setPricePerNight(request.pricePerNight());
        property.setLocationLat(location.latitude());
        property.setLocationLng(location.longitude());
        property.setIsAvailable(request.isAvailable() == null || request.isAvailable());
        property.setMaxGuests(request.maxGuests());
        property.setNumOfBedrooms(defaultToZero(request.numOfBedrooms()));
        property.setNumOfBeds(defaultToZero(request.numOfBeds()));
        property.setNumOfBaths(defaultToZero(request.numOfBaths()));
        property.setCity(request.city().trim());
        property.setCategory(request.category());

        return mapToDto(propertyRepository.save(property));
    }

    @Transactional
    public void deleteProperty(Long id, String email) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomosci"));

        checkPropertyManagementPermission(property, email);

        List<Booking> bookings = bookingRepository.findAllByPropertyId(id);
        boolean hasNonCancelledBookings = bookings.stream()
                .anyMatch(booking -> booking.getStatus() != BookingStatus.CANCELLED);

        if (hasNonCancelledBookings) {
            throw new IllegalArgumentException("Nie mozna usunac ogloszenia, ktore ma aktywne lub zakonczone rezerwacje.");
        }

        propertyImageService.deleteUploadedFilesForProperty(id);
        propertyImageRepository.deleteAllByPropertyId(id);
        reviewRepository.deleteAllByPropertyId(id);
        bookingRepository.deleteAllByPropertyId(id);
        propertyRepository.delete(property);
    }

    private void updateEntityFromDto(Property p, PropertyDto dto) {
        p.setTitle(dto.title());
        p.setDescription(dto.description());
        p.setPricePerNight(dto.pricePerNight());
        p.setLocationLat(dto.locationLat());
        p.setLocationLng(dto.locationLng());
        p.setIsAvailable(dto.isAvailable());
        p.setMaxGuests(dto.maxGuests());
        p.setNumOfBedrooms(defaultToZero(dto.numOfBedrooms()));
        p.setNumOfBeds(defaultToZero(dto.numOfBeds()));
        p.setNumOfBaths(defaultToZero(dto.numOfBaths()));
        p.setCity(dto.city());
        p.setCategory(dto.category());
    }

    private Integer defaultToZero(Integer value) {
        return value == null ? 0 : value;
    }

    private void checkPropertyManagementPermission(Property property, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika"));
        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isOwner = property.getHost().getId().equals(user.getId());

        if (!isAdmin && !isOwner) {
            throw new IllegalArgumentException("Brak uprawnien do edycji tej oferty.");
        }
    }

    // Mapowanie encji na DTO
    public PropertyDto mapToDto(Property property) {
        Long propertyId = property.getId();
        return mapToDto(
                property,
                getMainImageUrls(List.of(propertyId)).get(propertyId),
                getAverageRatings(List.of(propertyId)).get(propertyId)
        );
    }

    public List<PropertyDto> mapToDtos(List<Property> properties) {
        List<Long> propertyIds = properties.stream().map(Property::getId).toList();
        Map<Long, String> mainImageUrls = getMainImageUrls(propertyIds);
        Map<Long, Double> averageRatings = getAverageRatings(propertyIds);

        return properties.stream()
                .map(property -> mapToDto(
                        property,
                        mainImageUrls.get(property.getId()),
                        averageRatings.get(property.getId())
                ))
                .collect(Collectors.toList());
    }

    private Map<Long, String> getMainImageUrls(List<Long> propertyIds) {
        if (propertyIds.isEmpty()) {
            return Map.of();
        }

        Map<Long, String> mainImageUrls = new HashMap<>();
        propertyImageRepository.findImageSummariesByPropertyIds(propertyIds).forEach(image ->
                mainImageUrls.putIfAbsent(image.getPropertyId(), image.getImageUrl()));
        return mainImageUrls;
    }

    private Map<Long, Double> getAverageRatings(List<Long> propertyIds) {
        if (propertyIds.isEmpty()) {
            return Map.of();
        }

        Map<Long, Double> averageRatings = new HashMap<>();
        List<PropertyRatingSummary> summaries = reviewRepository.findAverageRatingsByPropertyIds(propertyIds);
        summaries.forEach(summary -> averageRatings.put(summary.getPropertyId(), summary.getAverageRating()));
        return averageRatings;
    }

    private PropertyDto mapToDto(Property property, String mainImageUrl, Double averageRating) {

        return new PropertyDto(
                property.getId(),
                property.getHost().getId(),
                property.getTitle(),
                property.getDescription(),
                property.getPricePerNight(),
                property.getLocationLat(),
                property.getLocationLng(),
                property.getIsAvailable(),
                property.getMaxGuests(),
                property.getNumOfBedrooms(),
                property.getNumOfBeds(),
                property.getNumOfBaths(),
                property.getCity(),
                averageRating == null ? 0.0 : averageRating,
                mainImageUrl,
                property.getCategory()
        );
    }

    // Pobieranie wszystkich mieszkań
    public List<PropertyDto> getAllProperties() {
        return mapToDtos(propertyRepository.findAll());
    }

    // Filtrowanie z paginacją (zwraca Page)
    public Page<PropertyDto> getFilteredProperties(
            Integer minGuests,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minBedrooms,
            Integer minBeds,
            Integer minBaths,
            String query,
            String city,
            Double minRating,
            LocalDate startDate,
            LocalDate endDate,
            PropertyCategory category,
            String sortBy,
            Pageable pageable) {

        validateAvailabilityDates(startDate, endDate);
        validatePriceRange(minPrice, maxPrice);
        String normalizedQuery = query == null || query.isBlank() ? null : query.trim();
        String normalizedSortBy = normalizeSortBy(sortBy);
        Pageable unsortedPageable = org.springframework.data.domain.PageRequest.of(pageable.getPageNumber(), pageable.getPageSize());

        if (startDate != null) {
            Page<Property> properties = propertyRepository.findByFiltersAndAvailableDateRange(
                    minGuests, minPrice, maxPrice, minBedrooms, minBeds, minBaths, normalizedQuery, city, minRating, category, startDate, endDate, normalizedSortBy, unsortedPageable
            );
            List<Long> propertyIds = properties.getContent().stream().map(Property::getId).toList();
            Map<Long, String> mainImageUrls = getMainImageUrls(propertyIds);
            Map<Long, Double> averageRatings = getAverageRatings(propertyIds);
            return properties.map(property -> mapToDto(
                    property,
                    mainImageUrls.get(property.getId()),
                    averageRatings.get(property.getId())
            ));
        }

        Page<Property> properties = propertyRepository.findByFilters(
                minGuests, minPrice, maxPrice, minBedrooms, minBeds, minBaths, normalizedQuery, city, minRating, category, normalizedSortBy, unsortedPageable
        );
        List<Long> propertyIds = properties.getContent().stream().map(Property::getId).toList();
        Map<Long, String> mainImageUrls = getMainImageUrls(propertyIds);
        Map<Long, Double> averageRatings = getAverageRatings(propertyIds);
        return properties.map(property -> mapToDto(
                property,
                mainImageUrls.get(property.getId()),
                averageRatings.get(property.getId())
        ));
    }

    private String normalizeSortBy(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return null;
        }

        return switch (sortBy) {
            case "rating-asc", "rating-desc", "price-asc", "price-desc" -> sortBy;
            default -> throw new IllegalArgumentException("Nieobsługiwany sposób sortowania.");
        };
    }

    private void validatePriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        if (minPrice != null && maxPrice != null && maxPrice.compareTo(minPrice) < 0) {
            throw new IllegalArgumentException("Cena maksymalna nie moze byc nizsza niz cena minimalna.");
        }
    }

    private void validateAvailabilityDates(LocalDate startDate, LocalDate endDate) {
        if ((startDate == null) != (endDate == null)) {
            throw new IllegalArgumentException("Podaj jednoczesnie date poczatkowa i koncowa dostepnosci.");
        }

        if (startDate != null && !endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("Data koncowa dostepnosci musi byc pozniejsza niz data poczatkowa.");
        }
    }
}
