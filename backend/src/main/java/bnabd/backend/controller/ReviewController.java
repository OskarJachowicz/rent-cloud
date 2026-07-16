package bnabd.backend.controller;

import bnabd.backend.dto.ReviewDto;
import bnabd.backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewDto> addReview(@Valid @RequestBody ReviewDto reviewDto, Principal principal) {
        ReviewDto createdReview = reviewService.addReview(reviewDto, principal.getName());
        return new ResponseEntity<>(createdReview, HttpStatus.CREATED);
    }

    @GetMapping("/property/{propertyId}")
    public ResponseEntity<List<ReviewDto>> getPropertyReviews(@PathVariable Long propertyId) {
        List<ReviewDto> reviews = reviewService.getPropertyReviews(propertyId);
        return ResponseEntity.ok(reviews);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id, Principal principal) {
        reviewService.deleteReview(id, principal.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReviewDto>> getMyReviews(Principal principal) {
        return ResponseEntity.ok(reviewService.getMyReviews(principal.getName()));
    }
}