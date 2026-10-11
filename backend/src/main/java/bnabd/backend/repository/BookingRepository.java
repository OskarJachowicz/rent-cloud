package bnabd.backend.repository;

import bnabd.backend.entity.Booking;
import bnabd.backend.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByClientId(Long clientId);
    List<Booking> findAllByPropertyId(Long propertyId);
    List<Booking> findAllByEndDateBeforeAndStatus(LocalDate endDate, BookingStatus status);
    void deleteAllByPropertyId(Long propertyId);

    // Sprawdzenie czy istnieje rezerwacja w danym terminie
    @Query("SELECT COUNT(b) > 0 FROM Booking b " +
            "WHERE b.property.id = :propertyId " +
            "AND b.status != 'CANCELLED' " +
            "AND b.startDate < :endDate AND b.endDate > :startDate")
    boolean existsOverlappingBooking(Long propertyId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT COUNT(b) > 0 FROM Booking b " +
            "WHERE b.property.id = :propertyId " +
            "AND b.id != :bookingId " +
            "AND b.status = 'CONFIRMED' " +
            "AND b.startDate < :endDate AND b.endDate > :startDate")
    boolean existsOverlappingConfirmedBooking(Long propertyId, Long bookingId, LocalDate startDate, LocalDate endDate);
}
