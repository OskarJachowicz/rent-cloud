package bnabd.backend.controller;

import bnabd.backend.dto.AdminUpdateUserRequest;
import bnabd.backend.dto.UserDto;
import bnabd.backend.entity.User;
import bnabd.backend.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<UserDto>> getUsers() {
        return ResponseEntity.ok(
                userRepository.findAll().stream()
                        .map(this::mapToDto)
                        .toList()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUser(@PathVariable Long id) {
        User user = findUserById(id);

        return ResponseEntity.ok(mapToDto(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequest request,
            Authentication authentication) {
        User user = findUserById(id);
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String currentUserEmail = getAuthenticatedEmail(authentication);

        userRepository.findByEmailIgnoreCase(email)
                .filter(existingUser -> !existingUser.getId().equals(id))
                .ifPresent(existingUser -> {
                    throw new IllegalArgumentException("Uzytkownik o takim emailu juz istnieje");
                });

        boolean isCurrentUser = currentUserEmail.equalsIgnoreCase(user.getEmail());
        if (isCurrentUser && !email.equals(user.getEmail())) {
            throw new IllegalArgumentException("Własny adres e-mail zmień w ustawieniach konta.");
        }

        if (isCurrentUser && Boolean.FALSE.equals(request.isActive())) {
            throw new IllegalArgumentException("Nie mozna dezaktywowac wlasnego konta administratora");
        }

        if (isCurrentUser && !request.role().name().equals("ADMIN")) {
            throw new IllegalArgumentException("Nie mozna odebrac sobie roli administratora");
        }

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setRole(request.role());
        user.setActive(request.isActive());

        return ResponseEntity.ok(mapToDto(userRepository.save(user)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, Authentication authentication) {
        User user = findUserById(id);
        String currentUserEmail = getAuthenticatedEmail(authentication);

        if (currentUserEmail.equals(user.getEmail())) {
            throw new IllegalArgumentException("Nie mozna usunac wlasnego konta administratora");
        }

        userRepository.delete(user);

        return ResponseEntity.noContent().build();
    }

    private User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika o ID: " + id));
    }

    private String getAuthenticatedEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Brak danych uwierzytelnionego administratora");
        }

        return authentication.getName();
    }

    private UserDto mapToDto(User user) {
        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.isActive(),
                Collections.emptyList()
        );
    }
}
