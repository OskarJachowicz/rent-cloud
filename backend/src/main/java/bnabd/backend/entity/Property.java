package bnabd.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name="properties")
@Data
public class Property {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    // relacja z User
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "price_per_night", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerNight;

    @Column(name = "location_lat", precision = 9, scale = 6)
    private BigDecimal locationLat;

    @Column(name = "location_lng", precision = 9, scale = 6)
    private BigDecimal locationLng;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable = true;

    @Column(name = "max_guests", nullable = false)
    private Integer maxGuests;

    @Column(name = "num_of_bedrooms", nullable = false, columnDefinition = "integer default 0")
    private Integer numOfBedrooms = 0;

    @Column(name = "num_of_beds", nullable = false, columnDefinition = "integer default 0")
    private Integer numOfBeds = 0;

    @Column(name = "num_of_baths", nullable = false, columnDefinition = "integer default 0")
    private Integer numOfBaths = 0;

    @Column(name = "city", length = 100)
    private String city;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private PropertyCategory category;
}
