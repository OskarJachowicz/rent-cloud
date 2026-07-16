package bnabd.backend.controller;

import bnabd.backend.dto.PropertyImageDto;
import bnabd.backend.service.PropertyImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyImageController {

    private final PropertyImageService propertyImageService;

    // Dodawanie nowego zdjęcia do nieruchomości
    @PostMapping("/{propertyId}/images")
    public ResponseEntity<PropertyImageDto> addImage(
            @PathVariable Long propertyId,
            @Valid @RequestBody PropertyImageDto propertyImageDto,
            Principal principal) {
        PropertyImageDto savedImage = propertyImageService.addImage(propertyId, propertyImageDto, principal.getName());
        return new ResponseEntity<>(savedImage, HttpStatus.CREATED);
    }

    @PostMapping(value = "/{propertyId}/images/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyImageDto> uploadImage(
            @PathVariable Long propertyId,
            @RequestPart("file") MultipartFile file,
            @RequestParam(defaultValue = "false") Boolean isMain,
            Principal principal) {
        PropertyImageDto savedImage = propertyImageService.uploadImage(propertyId, file, isMain, principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(savedImage);
    }

    // Ustawianie konkretnego zdjęcia jako główne (okładka)
    @PutMapping("/images/{imageId}/set-main")
    public ResponseEntity<Void> setMainImage(@PathVariable Long imageId, Principal principal) {
        propertyImageService.setMainImage(imageId, principal.getName());
        return ResponseEntity.ok().build();
    }

    // Pobieranie wszystkich zdjęć dla konkretnej nieruchomości
    @GetMapping("/{propertyId}/images")
    public ResponseEntity<List<PropertyImageDto>> getImagesByPropertyId(@PathVariable Long propertyId) {
        List<PropertyImageDto> images = propertyImageService.getImagesByPropertyId(propertyId);
        return ResponseEntity.ok(images);
    }

    // Usuwanie zdjęcia
    @DeleteMapping("/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long imageId, Principal principal) {
        propertyImageService.deleteImage(imageId, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
