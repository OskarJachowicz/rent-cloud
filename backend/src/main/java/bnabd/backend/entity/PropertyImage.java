package bnabd.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name="property_images")
@Data
public class PropertyImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relacja do nieruchomości
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(name = "image_url", nullable = false, length = 512)
    private String imageUrl;

    // Czy zdjęcie główne
    @Column(name = "is_main", nullable = false)
    private Boolean isMain = false;
}