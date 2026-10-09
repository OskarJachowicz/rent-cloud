package bnabd.backend.repository;

import bnabd.backend.entity.PropertyImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PropertyImageRepository extends JpaRepository<PropertyImage, Long> {
    List<PropertyImage> findAllByPropertyId(Long propertyId);
    void deleteAllByPropertyId(Long propertyId);

    @Query("SELECT image.property.id AS propertyId, image.imageUrl AS imageUrl, image.isMain AS isMain, image.id AS imageId " +
            "FROM PropertyImage image " +
            "WHERE image.property.id IN :propertyIds " +
            "ORDER BY image.property.id ASC, image.isMain DESC, image.id ASC")
    List<PropertyImageSummary> findImageSummariesByPropertyIds(@Param("propertyIds") List<Long> propertyIds);

    interface PropertyImageSummary {
        Long getPropertyId();
        String getImageUrl();
        Boolean getIsMain();
        Long getImageId();
    }
}
