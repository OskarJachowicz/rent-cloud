package bnabd.backend.repository;

import bnabd.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByPropertyId(Long propertyId);
    boolean existsByPropertyIdAndClientId(Long propertyId, Long clientId);
    void deleteAllByPropertyId(Long propertyId);
    List<Review> findByClientId(Long clientId);
}
