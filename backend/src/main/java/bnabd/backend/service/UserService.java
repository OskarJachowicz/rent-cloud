package bnabd.backend.service;

import bnabd.backend.dto.ChangeEmailRequest;
import bnabd.backend.dto.ChangePasswordRequest;
import bnabd.backend.dto.UpdateProfileRequest;
import bnabd.backend.dto.UserDto;
import bnabd.backend.dto.PropertyDto;
import bnabd.backend.entity.User;
import bnabd.backend.entity.Property;
import bnabd.backend.repository.UserRepository;
import bnabd.backend.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyService propertyService;
    private final PasswordEncoder passwordEncoder;

    // Pobieranie danych zalogowanego użytkownika
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika o emailu: " + email));
        return mapToDto(user);
    }

    // Aktualizacja podstawowych danych profilu
    @Transactional
    public UserDto updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        if (request.name() != null && !request.name().trim().isEmpty()) {
            user.setName(request.name());
        }

        return mapToDto(userRepository.save(user));
    }

    // Bezpieczna zmiana hasła
    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        // Czy stare hasło poprawne
        if (!passwordEncoder.matches(request.oldPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Podane obecne hasło jest niepoprawne.");
        }

        // Walidacja nowego hasła
        if (request.newPassword() == null || request.newPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Nowe hasło nie może być puste.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public UserDto changeEmail(String email, ChangeEmailRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika"));

        if (!passwordEncoder.matches(request.oldPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Podane obecne haslo jest niepoprawne.");
        }

        String newEmail = request.newEmail().trim();

        if (newEmail.isEmpty()) {
            throw new IllegalArgumentException("Nowy adres email nie moze byc pusty.");
        }

        if (!newEmail.equalsIgnoreCase(user.getEmail())) {
            userRepository.findByEmail(newEmail).ifPresent(existingUser -> {
                throw new IllegalArgumentException("Ten adres email jest juz zajety.");
            });
        }

        user.setEmail(newEmail);
        return mapToDto(userRepository.save(user));
    }

    // Pobieranie ulubionych nieruchomości
    @Transactional(readOnly = true)
    public List<PropertyDto> getFavorites(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        return user.getFavoriteProperties().stream()
                .map(property -> propertyService.getPropertyById(property.getId()))
                .collect(Collectors.toList());
    }

    // Dodawanie do ulubionych
    @Transactional
    public void addFavorite(String email, Long propertyId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        user.getFavoriteProperties().add(property);
        userRepository.save(user);
    }

    // Usuwanie z ulubionych
    @Transactional
    public void removeFavorite(String email, Long propertyId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        user.getFavoriteProperties().remove(property);
        userRepository.save(user);
    }

    private UserDto mapToDto(User user) {
        List<PropertyDto> favorites = user.getFavoriteProperties().stream()
                .map(propertyService::mapToDto)
                .collect(Collectors.toList());

        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.isActive(),
                favorites
        );
    }
}
