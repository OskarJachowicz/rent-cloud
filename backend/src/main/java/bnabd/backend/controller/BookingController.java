package bnabd.backend.controller;

import bnabd.backend.dto.BookingDto;
import bnabd.backend.dto.ArchivedBookingDto;
import bnabd.backend.dto.BookingCalendarDto;
import bnabd.backend.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    // Tworzenie nowej rezerwacji
    @PostMapping
    public ResponseEntity<BookingDto> createBooking(@Valid @RequestBody BookingDto bookingDto, Principal principal) {
        BookingDto createdBooking = bookingService.createBooking(bookingDto, principal.getName());
        return new ResponseEntity<>(createdBooking, HttpStatus.CREATED);
    }

    // Lista rezerwacji użytkownika
    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingDto>> getMyBookings(Principal principal) {
        List<BookingDto> myBookings = bookingService.getMyBookings(principal.getName());
        return ResponseEntity.ok(myBookings);
    }

    // Anulowanie rezerwacji
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<BookingDto> cancelBooking(@PathVariable Long id, Principal principal) {
        BookingDto cancelledBooking = bookingService.cancelBooking(id, principal.getName());
        return ResponseEntity.ok(cancelledBooking);
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<BookingDto> confirmBooking(@PathVariable Long id, Principal principal) {
        BookingDto confirmedBooking = bookingService.confirmBooking(id, principal.getName());
        return ResponseEntity.ok(confirmedBooking);
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<BookingDto> rejectBooking(@PathVariable Long id, Principal principal) {
        BookingDto rejectedBooking = bookingService.rejectBooking(id, principal.getName());
        return ResponseEntity.ok(rejectedBooking);
    }

    // Kalendarz zajętości oferty zawiera wyłącznie zakresy dat i status.
    @GetMapping("/property/{propertyId}")
    public ResponseEntity<List<BookingCalendarDto>> getPropertyBookingCalendar(
            @PathVariable Long propertyId,
            Principal principal) {
        return ResponseEntity.ok(bookingService.getPropertyBookingCalendar(propertyId, principal.getName()));
    }

    // Szczegóły rezerwacji w panelu gospodarza; dostępne wyłącznie dla właściciela oferty.
    @GetMapping("/property/{propertyId}/reservations")
    public ResponseEntity<List<BookingDto>> getPropertyBookings(
            @PathVariable Long propertyId,
            Principal principal) {
        return ResponseEntity.ok(bookingService.getPropertyBookings(propertyId, principal.getName()));
    }

    // Szczegóły pojedynczej rezerwacji
    @GetMapping("/{id}")
    public ResponseEntity<BookingDto> getBookingById(@PathVariable Long id, Principal principal) {
        BookingDto booking = bookingService.getBookingById(id, principal.getName());
        return ResponseEntity.ok(booking);
    }

    // Lista archiwalnych rezerwacji użytkownika
    @GetMapping("/me/archived")
    public ResponseEntity<List<ArchivedBookingDto>> getMyArchivedBookings(Principal principal) {
        List<ArchivedBookingDto> myArchivedBookings = bookingService.getMyArchivedBookings(principal.getName());
        return ResponseEntity.ok(myArchivedBookings);
    }
}
