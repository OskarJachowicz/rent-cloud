package bnabd.backend.repository;

import bnabd.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByPropertyId(Long propertyId);
    boolean existsByPropertyIdAndClientId(Long propertyId, Long clientId);
    void deleteAllByPropertyId(Long propertyId);
    List<Review> findByClientId(Long clientId);

    @Query("SELECT r.property.id AS propertyId, AVG(r.overallRating) AS averageRating " +
            "FROM Review r WHERE r.property.id IN :propertyIds GROUP BY r.property.id")
    List<PropertyRatingSummary> findAverageRatingsByPropertyIds(@Param("propertyIds") List<Long> propertyIds);
}
