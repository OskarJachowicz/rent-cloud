package bnabd.backend.repository;

import bnabd.backend.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import bnabd.backend.entity.PropertyCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findAllByHostId(Long hostId);
    List<Property> findAllByIsAvailableTrue();

    @Query("SELECT p FROM Property p WHERE " +
            "(:minGuests IS NULL OR p.maxGuests >= :minGuests) AND " +
            "(:minPrice IS NULL OR p.pricePerNight >= :minPrice) AND " +
            "(:maxPrice IS NULL OR p.pricePerNight <= :maxPrice) AND " +
            "(:minBedrooms IS NULL OR p.numOfBedrooms >= :minBedrooms) AND " +
            "(:minBeds IS NULL OR p.numOfBeds >= :minBeds) AND " +
            "(:minBaths IS NULL OR p.numOfBaths >= :minBaths) AND " +
            "(:query IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) " +
            "OR LOWER(p.city) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%'))) AND " +
            "(:city IS NULL OR LOWER(p.city) = LOWER(CAST(:city AS string))) AND " +
            "(:isAvailable IS NULL OR p.isAvailable = :isAvailable) AND " +
            "(:minRating IS NULL OR (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) >= :minRating) AND " +
            "(:category IS NULL OR p.category = :category) " +
            "ORDER BY " +
            "CASE WHEN :sortBy = 'price-asc' THEN p.pricePerNight END ASC, " +
            "CASE WHEN :sortBy = 'price-desc' THEN p.pricePerNight END DESC, " +
            "CASE WHEN :sortBy = 'rating-asc' THEN (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) END ASC, " +
            "CASE WHEN :sortBy = 'rating-desc' THEN (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) END DESC, " +
            "p.id ASC")
    Page<Property> findByFilters(
            @Param("minGuests") Integer minGuests,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minBedrooms") Integer minBedrooms,
            @Param("minBeds") Integer minBeds,
            @Param("minBaths") Integer minBaths,
            @Param("query") String query,
            @Param("city") String city,
            @Param("isAvailable") Boolean isAvailable,
            @Param("minRating") Double minRating,
            @Param("category") PropertyCategory category,
            @Param("sortBy") String sortBy,
            Pageable pageable
    );

    @Query("SELECT p FROM Property p WHERE " +
            "(:minGuests IS NULL OR p.maxGuests >= :minGuests) AND " +
            "(:minPrice IS NULL OR p.pricePerNight >= :minPrice) AND " +
            "(:maxPrice IS NULL OR p.pricePerNight <= :maxPrice) AND " +
            "(:minBedrooms IS NULL OR p.numOfBedrooms >= :minBedrooms) AND " +
            "(:minBeds IS NULL OR p.numOfBeds >= :minBeds) AND " +
            "(:minBaths IS NULL OR p.numOfBaths >= :minBaths) AND " +
            "(:query IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) " +
            "OR LOWER(p.city) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%'))) AND " +
            "(:city IS NULL OR LOWER(p.city) = LOWER(CAST(:city AS string))) AND " +
            "(:isAvailable IS NULL OR p.isAvailable = :isAvailable) AND " +
            "(:minRating IS NULL OR (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) >= :minRating) AND " +
            "(:category IS NULL OR p.category = :category) AND " +
            "NOT EXISTS (" +
            "   SELECT b FROM Booking b WHERE b.property.id = p.id " +
            "   AND b.status != 'CANCELLED' " +
            "   AND b.startDate < :endDate AND b.endDate > :startDate" +
            ") " +
            "ORDER BY " +
            "CASE WHEN :sortBy = 'price-asc' THEN p.pricePerNight END ASC, " +
            "CASE WHEN :sortBy = 'price-desc' THEN p.pricePerNight END DESC, " +
            "CASE WHEN :sortBy = 'rating-asc' THEN (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) END ASC, " +
            "CASE WHEN :sortBy = 'rating-desc' THEN (SELECT COALESCE(AVG(r.overallRating), 0.0) FROM Review r WHERE r.property.id = p.id) END DESC, " +
            "p.id ASC")
    Page<Property> findByFiltersAndAvailableDateRange(
            @Param("minGuests") Integer minGuests,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minBedrooms") Integer minBedrooms,
            @Param("minBeds") Integer minBeds,
            @Param("minBaths") Integer minBaths,
            @Param("query") String query,
            @Param("city") String city,
            @Param("isAvailable") Boolean isAvailable,
            @Param("minRating") Double minRating,
            @Param("category") PropertyCategory category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("sortBy") String sortBy,
            Pageable pageable
    );
}
