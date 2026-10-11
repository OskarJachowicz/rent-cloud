package bnabd.backend.service;

import bnabd.backend.dto.PropertyImageDto;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.PropertyImage;
import bnabd.backend.entity.User;
import bnabd.backend.repository.PropertyImageRepository;
import bnabd.backend.repository.PropertyRepository;
import bnabd.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PropertyImageService {

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png");
    private static final Path UPLOADS_ROOT = Path.of("uploads", "properties");
    private static final String PUBLIC_UPLOADS_BASE_URL = "http://localhost:8080/uploads/properties";

    private final PropertyImageRepository propertyImageRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @Transactional
    public PropertyImageDto addImage(Long propertyId, PropertyImageDto dto, String userEmail) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        // Sprawdzenie czy użytkownik to właściciel lub ADMIN
        checkPropertyOwnership(property, userEmail);

        List<PropertyImage> existingImages = propertyImageRepository.findAllByPropertyId(propertyId);

        PropertyImage image = new PropertyImage();
        image.setProperty(property);
        image.setImageUrl(dto.imageUrl());

        // Pierwsze zdjęcie -> główne
        if (existingImages.isEmpty()) {
            image.setIsMain(true);
        } else {
            image.setIsMain(dto.isMain() != null && dto.isMain());
        }

        // Nowe zdjęcie główne, reset poprzedniego
        if (image.getIsMain()) {
            resetMainImageForProperty(propertyId);
        }

        return mapToDto(propertyImageRepository.save(image));
    }

    @Transactional
    public PropertyImageDto uploadImage(Long propertyId, MultipartFile file, Boolean isMain, String userEmail) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomosci"));

        checkPropertyOwnership(property, userEmail);
        String contentType = file.getContentType();

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Plik zdjecia nie moze byc pusty.");
        }

        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Dozwolone sa tylko pliki JPG i PNG.");
        }

        String extension = "image/png".equals(contentType) ? ".png" : ".jpg";
        String filename = UUID.randomUUID() + extension;
        Path propertyUploadsPath = UPLOADS_ROOT.resolve(String.valueOf(propertyId)).toAbsolutePath().normalize();
        Path targetPath = propertyUploadsPath.resolve(filename).normalize();

        try {
            Files.createDirectories(propertyUploadsPath);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException exception) {
            throw new RuntimeException("Nie udalo sie zapisac pliku zdjecia.", exception);
        }

        return addImage(
                propertyId,
                new PropertyImageDto(null, propertyId, PUBLIC_UPLOADS_BASE_URL + "/" + propertyId + "/" + filename, isMain),
                userEmail
        );
    }

    @Transactional
    public void setMainImage(Long imageId, String userEmail) {
        PropertyImage targetImage = propertyImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono zdjęcia"));

        checkPropertyOwnership(targetImage.getProperty(), userEmail);

        // Wszystkie zdjęcia tego mieszkania na false
        resetMainImageForProperty(targetImage.getProperty().getId());

        // Ustawienie wybranego zdjęcia na true
        targetImage.setIsMain(true);
        propertyImageRepository.save(targetImage);
    }

    @Transactional
    public void deleteImage(Long imageId, String userEmail) {
        PropertyImage image = propertyImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono zdjęcia"));

        Property property = image.getProperty();
        checkPropertyOwnership(property, userEmail);

        boolean wasMain = image.getIsMain();
        String imageUrl = image.getImageUrl();

        propertyImageRepository.delete(image);

        // Usunięte główne -> inne jako główne
        if (wasMain) {
            List<PropertyImage> remainingImages = propertyImageRepository.findAllByPropertyId(property.getId());
            if (!remainingImages.isEmpty()) {
                PropertyImage newMain = remainingImages.get(0);
                newMain.setIsMain(true);
                propertyImageRepository.save(newMain);
            }
        }

        deleteUploadedImageFile(property.getId(), imageUrl);
    }

    public void deleteUploadedFilesForProperty(Long propertyId) {
        propertyImageRepository.findAllByPropertyId(propertyId)
                .forEach(image -> deleteUploadedImageFile(propertyId, image.getImageUrl()));
    }

    private void deleteUploadedImageFile(Long propertyId, String imageUrl) {
        String ownedUploadPrefix = PUBLIC_UPLOADS_BASE_URL + "/" + propertyId + "/";
        if (imageUrl == null || !imageUrl.startsWith(ownedUploadPrefix)) {
            return;
        }

        String filename = imageUrl.substring(ownedUploadPrefix.length());
        Path propertyUploadsPath = UPLOADS_ROOT.resolve(String.valueOf(propertyId))
                .toAbsolutePath()
                .normalize();
        Path filePath = propertyUploadsPath.resolve(filename).normalize();

        if (!filePath.startsWith(propertyUploadsPath) || filePath.equals(propertyUploadsPath)) {
            return;
        }

        try {
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            System.err.println("Nie udało się usunąć fizycznego pliku: " + filePath);
        }
    }

    public List<PropertyImageDto> getImagesByPropertyId(Long propertyId) {
        if (!propertyRepository.existsById(propertyId)) {
            throw new RuntimeException("Nie znaleziono nieruchomości o ID: " + propertyId);
        }

        return propertyImageRepository.findAllByPropertyId(propertyId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    private void resetMainImageForProperty(Long propertyId) {
        List<PropertyImage> images = propertyImageRepository.findAllByPropertyId(propertyId);
        for (PropertyImage img : images) {
            if (img.getIsMain()) {
                img.setIsMain(false);
                propertyImageRepository.save(img);
            }
        }
    }

    private void checkPropertyOwnership(Property property, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        boolean isAdmin = "ADMIN".equals(user.getRole().toString());
        boolean isOwner = property.getHost().getId().equals(user.getId());

        if (!isAdmin && !isOwner) {
            throw new RuntimeException("Brak uprawnień. Tylko właściciel nieruchomości lub administrator może zarządzać zdjęciami.");
        }
    }

    private PropertyImageDto mapToDto(PropertyImage image) {
        return new PropertyImageDto(
                image.getId(),
                image.getProperty().getId(),
                image.getImageUrl(),
                image.getIsMain()
        );
    }
}
