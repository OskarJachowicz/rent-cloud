package bnabd.backend.repository;

import bnabd.backend.entity.ArchivedBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArchivedBookingRepository extends JpaRepository<ArchivedBooking, Long> {
    List<ArchivedBooking> findAllByUserId(Long userId);
    boolean existsByUserIdAndPropertyId(Long userId, Long propertyId);
}
