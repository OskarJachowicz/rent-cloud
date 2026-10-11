package bnabd.backend.service;

import bnabd.backend.dto.ReviewDto;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.Review;
import bnabd.backend.entity.User;
import bnabd.backend.repository.ArchivedBookingRepository;
import bnabd.backend.repository.PropertyRepository;
import bnabd.backend.repository.ReviewRepository;
import bnabd.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final ArchivedBookingRepository archivedBookingRepository;

    @Transactional
    public ReviewDto addReview(ReviewDto dto, String userEmail) {
        User client = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        Property property = propertyRepository.findById(dto.propertyId())
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        // Walidacja cząstkowych ocen (każda musi być 1-5)
        if (isInvalidRating(dto.cleanlinessRating()) ||
                isInvalidRating(dto.communicationRating()) ||
                isInvalidRating(dto.locationRating()) ||
                isInvalidRating(dto.valueRating())) {
            throw new IllegalArgumentException("Wszystkie oceny składowe muszą wynosić od 1 do 5.");
        }

        // Sprawdzenie, czy klient faktycznie ma ten pobyt w archiwum
        boolean hasCompletedStay = archivedBookingRepository.findAllByUserId(client.getId())
                .stream()
                .anyMatch(archive -> archive.getPropertyId().equals(property.getId()));

        if (!hasCompletedStay) {
            throw new RuntimeException("Możesz ocenić tylko te miejsca, w których zakończyłeś pobyt.");
        }

        if (reviewRepository.existsByPropertyIdAndClientId(property.getId(), client.getId())) {
            throw new IllegalArgumentException("Możesz dodać tylko jedną opinię dla tej oferty.");
        }

        // Obliczanie średniej (oceny ogólnej)
        double overallRating = (dto.cleanlinessRating() + dto.communicationRating() +
                dto.locationRating() + dto.valueRating()) / 4.0;

        // Budowanie i zapis encji
        Review review = new Review();
        review.setProperty(property);
        review.setClient(client);
        review.setCleanlinessRating(dto.cleanlinessRating());
        review.setCommunicationRating(dto.communicationRating());
        review.setLocationRating(dto.locationRating());
        review.setValueRating(dto.valueRating());
        review.setOverallRating(overallRating);
        review.setComment(dto.comment());

        return mapToDto(reviewRepository.save(review));
    }

    public List<ReviewDto> getPropertyReviews(Long propertyId) {
        return reviewRepository.findAllByPropertyId(propertyId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public void deleteReview(Long reviewId, String userEmail) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono opinii o ID: " + reviewId));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        // Sprawdzenie uprawnień
        boolean isAdmin = "ADMIN".equals(user.getRole().toString());
        boolean isAuthor = review.getClient().getId().equals(user.getId());

        if (!isAdmin && !isAuthor) {
            throw new RuntimeException("Brak uprawnień. Tylko autor opinii lub administrator mogą ją usunąć.");
        }

        reviewRepository.delete(review);
    }

    public List<ReviewDto> getMyReviews(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Użytkownik nie istnieje"));

        return reviewRepository.findByClientId(user.getId())
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    private boolean isInvalidRating(Integer rating) {
        return rating == null || rating < 1 || rating > 5;
    }

    private ReviewDto mapToDto(Review review) {
        return new ReviewDto(
                review.getId(),
                review.getProperty().getId(),
                review.getClient().getId(),
                review.getClient().getName(),
                review.getCreatedAt(),
                review.getCleanlinessRating(),
                review.getCommunicationRating(),
                review.getLocationRating(),
                review.getValueRating(),
                review.getOverallRating(),
                review.getComment()
        );
    }
}
