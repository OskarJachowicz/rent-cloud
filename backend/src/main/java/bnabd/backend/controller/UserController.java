package bnabd.backend.controller;

import bnabd.backend.dto.ChangeEmailRequest;
import bnabd.backend.dto.ChangeEmailResponse;
import bnabd.backend.dto.ChangePasswordRequest;
import bnabd.backend.dto.HostRoleRequestDto;
import bnabd.backend.dto.UpdateProfileRequest;
import bnabd.backend.dto.UserDto;
import bnabd.backend.dto.PropertyDto;
import bnabd.backend.service.HostRoleRequestService;
import bnabd.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final HostRoleRequestService hostRoleRequestService;

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(Principal principal) {
        UserDto currentUser = userService.getCurrentUser(principal.getName());
        return ResponseEntity.ok(currentUser);
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(
            @Valid @RequestBody UpdateProfileRequest updateProfileRequest,
            Principal principal) {
        UserDto updatedUser = userService.updateProfile(principal.getName(), updateProfileRequest);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(
            @Valid @RequestBody ChangePasswordRequest changePasswordRequest,
            Principal principal) {
        userService.changePassword(principal.getName(), changePasswordRequest);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/me/email")
    public ResponseEntity<ChangeEmailResponse> changeEmail(
            @Valid @RequestBody ChangeEmailRequest changeEmailRequest,
            Principal principal) {
        return ResponseEntity.ok(userService.changeEmail(principal.getName(), changeEmailRequest));
    }

    @PostMapping("/me/host-role-request")
    public ResponseEntity<HostRoleRequestDto> requestHostRole(Principal principal) {
        return ResponseEntity.ok(hostRoleRequestService.createRequest(principal.getName()));
    }

    @GetMapping("/me/host-role-requests")
    public ResponseEntity<List<HostRoleRequestDto>> getHostRoleRequests(Principal principal) {
        return ResponseEntity.ok(hostRoleRequestService.getUserRequests(principal.getName()));
    }

    // ULUBIONE NIERUCHOMOŚCI

    @GetMapping("/me/favorites")
    public ResponseEntity<List<PropertyDto>> getFavorites(Principal principal) {
        return ResponseEntity.ok(userService.getFavorites(principal.getName()));
    }

    @PostMapping("/me/favorites/{propertyId}")
    public ResponseEntity<Void> addFavorite(@PathVariable Long propertyId, Principal principal) {
        userService.addFavorite(principal.getName(), propertyId);
        return ResponseEntity.ok().build(); // 200 OK
    }

    @DeleteMapping("/me/favorites/{propertyId}")
    public ResponseEntity<Void> removeFavorite(@PathVariable Long propertyId, Principal principal) {
        userService.removeFavorite(principal.getName(), propertyId);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}
