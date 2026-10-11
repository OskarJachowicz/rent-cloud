package bnabd.backend.service;

import bnabd.backend.dto.BookingDto;
import bnabd.backend.dto.BookingCalendarDto;
import bnabd.backend.entity.Booking;
import bnabd.backend.entity.BookingStatus;
import bnabd.backend.entity.ArchivedBooking;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.User;
import bnabd.backend.repository.BookingRepository;
import bnabd.backend.repository.PropertyRepository;
import bnabd.backend.repository.UserRepository;
import bnabd.backend.repository.ArchivedBookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import bnabd.backend.dto.ArchivedBookingDto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final ArchivedBookingRepository archivedBookingRepository;

    // Tworzenie nowej rezerwacji
    @Transactional
    public BookingDto createBooking(BookingDto dto, String userEmail) {
        // Pobieranie użytkownika i nieruchomości
        User client = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        Property property = propertyRepository.findById(dto.propertyId())
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        if (!Boolean.TRUE.equals(property.getIsAvailable())) {
            throw new IllegalArgumentException("Ta oferta nie przyjmuje obecnie rezerwacji.");
        }

        if (dto.guestCount() == null || dto.guestCount() < 1) {
            throw new IllegalArgumentException("Rezerwacja musi obejmować co najmniej jednego gościa.");
        }
        if (dto.guestCount() > property.getMaxGuests()) {
            throw new IllegalArgumentException("Liczba gości przekracza limit tej nieruchomości.");
        }

        // Walidacja poprawności dat
        if (dto.startDate().isAfter(dto.endDate()) || dto.startDate().isEqual(dto.endDate())) {
            throw new IllegalArgumentException("Data zakończenia musi być po dacie rozpoczęcia");
        }
        if (dto.startDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Nie można rezerwować dat z przeszłości");
        }

        // Sprawdzenie dostępności terminu (Overlap Check)
        boolean isOverlapping = bookingRepository.existsOverlappingBooking(
                dto.propertyId(), dto.startDate(), dto.endDate()
        );
        if (isOverlapping) {
            throw new RuntimeException("Wybrany termin jest już zajęty");
        }

        // Automatyczne obliczenie ceny całkowitej (cena_za_noc * liczba_nocy)
        long nights = ChronoUnit.DAYS.between(dto.startDate(), dto.endDate());
        BigDecimal totalPrice = property.getPricePerNight().multiply(BigDecimal.valueOf(nights));

        // Budowanie encji rezerwacji
        Booking booking = new Booking();
        booking.setProperty(property);
        booking.setClient(client);
        booking.setStartDate(dto.startDate());
        booking.setEndDate(dto.endDate());
        booking.setGuestCount(dto.guestCount());
        booking.setTotalPrice(totalPrice);
        booking.setStatus(BookingStatus.PENDING); // Domyślny status po utworzeniu rezerwacji

        return mapToDto(bookingRepository.save(booking));
    }

    // Pobieranie szczegółów pojedynczej rezerwacji
    public BookingDto getBookingById(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono rezerwacji"));

        // Sprawdzenie czy pobierający to właściciel rezerwacji
        if (!booking.getClient().getEmail().equals(userEmail)) {
            throw new RuntimeException("Brak uprawnień do wyświetlenia tej rezerwacji");
        }

        return mapToDto(booking);
    }

    // Lista rezerwacji użytkownika
    public List<BookingDto> getMyBookings(String userEmail) {
        User client = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        return bookingRepository.findAllByClientId(client.getId())
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    // Anulowanie rezerwacji ze sprawdzeniem tożsamości
    @Transactional
    public BookingDto cancelBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono rezerwacji"));

        // Sprawdzenie czy anulujący to właściciel rezerwacji
        if (!booking.getClient().getEmail().equals(userEmail)) {
            throw new RuntimeException("Brak uprawnień do anulowania tej rezerwacji");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return mapToDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingDto confirmBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono rezerwacji"));

        checkHostPermission(booking, userEmail);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("Mozna zaakceptowac tylko oczekujaca rezerwacje.");
        }

        boolean isOverlapping = bookingRepository.existsOverlappingConfirmedBooking(
                booking.getProperty().getId(),
                booking.getId(),
                booking.getStartDate(),
                booking.getEndDate()
        );

        if (isOverlapping) {
            throw new IllegalArgumentException("Termin koliduje z juz zaakceptowana rezerwacja.");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        return mapToDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingDto rejectBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono rezerwacji"));

        checkHostPermission(booking, userEmail);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("Mozna odrzucic tylko oczekujaca rezerwacje.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return mapToDto(bookingRepository.save(booking));
    }

    // Kalendarz ujawnia tylko dane potrzebne do wyświetlenia zajętych terminów.
    @Transactional(readOnly = true)
    public List<BookingCalendarDto> getPropertyBookingCalendar(Long propertyId, String userEmail) {
        return findBookingsForHost(propertyId, userEmail).stream()
                .map(booking -> new BookingCalendarDto(
                        booking.getStartDate(),
                        booking.getEndDate(),
                        booking.getStatus().name()
                ))
                .toList();
    }

    // Szczegóły rezerwacji są dostępne tylko gospodarzowi danej oferty.
    @Transactional(readOnly = true)
    public List<BookingDto> getPropertyBookings(Long propertyId, String userEmail) {
        return findBookingsForHost(propertyId, userEmail)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    private List<Booking> findBookingsForHost(Long propertyId, String userEmail) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono nieruchomości"));

        if (!property.getHost().getEmail().equals(userEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Brak uprawnień do rezerwacji tej oferty");
        }

        return bookingRepository.findAllByPropertyId(propertyId);
    }

    private void checkHostPermission(Booking booking, String userEmail) {
        if (!booking.getProperty().getHost().getEmail().equals(userEmail)) {
            throw new RuntimeException("Brak uprawnien do zarzadzania ta rezerwacja");
        }
    }

    // Automatyczna archiwizacja rezerwacji
    @Scheduled(cron = "0 0 1 * * ?")
    @Transactional
    public void archivePastBookings() {
        LocalDate today = LocalDate.now();

        // Pobierz z bazy tylko potwierdzone rezerwacje, które już się zakończyły.
        List<Booking> expiredBookings = bookingRepository.findAllByEndDateBeforeAndStatus(
                today,
                BookingStatus.CONFIRMED
        );

        for (Booking booking : expiredBookings) {
            ArchivedBooking archive = new ArchivedBooking();
            archive.setPropertyId(booking.getProperty().getId());
            archive.setUserId(booking.getClient().getId());
            archive.setPropertyTitle(booking.getProperty().getTitle()); // Nazwa gdyby uległa zmianie
            archive.setStartDate(booking.getStartDate());
            archive.setEndDate(booking.getEndDate());
            archive.setGuestCount(booking.getGuestCount());
            archive.setTotalPrice(booking.getTotalPrice());
            archive.setStatus("COMPLETED"); // Pobyt statusem COMPLETED
            archive.setArchivedAt(LocalDateTime.now());

            archivedBookingRepository.save(archive);
            bookingRepository.delete(booking); // Usuwanie z aktywnej tabeli
        }
    }

    // Mapowanie z Encji na DTO
    private BookingDto mapToDto(Booking booking) {
        return new BookingDto(
                booking.getId(),
                booking.getProperty().getId(),
                booking.getClient().getId(),
                booking.getStartDate(),
                booking.getEndDate(),
                booking.getGuestCount(),
                booking.getTotalPrice(),
                booking.getStatus().name()
        );
    }

    public List<ArchivedBookingDto> getMyArchivedBookings(String email) {
        // Znajdź użytkownika
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        // Pobierz jego archiwalne rezerwacje z bazy
        List<ArchivedBooking> archivedBookings = archivedBookingRepository.findAllByUserId(user.getId());

        return archivedBookings.stream()
                .map(booking -> new ArchivedBookingDto(
                        booking.getId(),
                        booking.getPropertyId(),
                        user.getId(),
                        booking.getPropertyTitle(),
                        booking.getStartDate(),
                        booking.getEndDate(),
                        booking.getGuestCount(),
                        booking.getTotalPrice(),
                        booking.getStatus(),
                        booking.getArchivedAt()
                ))
                .toList();
    }
}
