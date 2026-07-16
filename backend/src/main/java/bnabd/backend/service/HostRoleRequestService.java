package bnabd.backend.service;

import bnabd.backend.dto.HostRoleRequestDto;
import bnabd.backend.entity.HostRoleRequest;
import bnabd.backend.entity.HostRoleRequestStatus;
import bnabd.backend.entity.Role;
import bnabd.backend.entity.User;
import bnabd.backend.repository.HostRoleRequestRepository;
import bnabd.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HostRoleRequestService {

    private final HostRoleRequestRepository hostRoleRequestRepository;
    private final UserRepository userRepository;

    @Transactional
    public HostRoleRequestDto createRequest(String userEmail) {
        User user = findUserByEmail(userEmail);

        if (user.getRole() != Role.CLIENT) {
            throw new IllegalArgumentException("Tylko uzytkownik z rola CLIENT moze wyslac prosbe o role HOST.");
        }

        if (hostRoleRequestRepository.existsByUserAndStatus(user, HostRoleRequestStatus.PENDING)) {
            throw new IllegalArgumentException("Masz juz oczekujaca prosbe o zmiane roli.");
        }

        HostRoleRequest request = HostRoleRequest.builder()
                .user(user)
                .status(HostRoleRequestStatus.PENDING)
                .build();

        return mapToDto(hostRoleRequestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<HostRoleRequestDto> getUserRequests(String userEmail) {
        User user = findUserByEmail(userEmail);

        return hostRoleRequestRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<HostRoleRequestDto> getAllRequests() {
        return hostRoleRequestRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public HostRoleRequestDto approveRequest(Long requestId) {
        HostRoleRequest request = findRequestById(requestId);

        ensurePending(request);
        request.setStatus(HostRoleRequestStatus.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        request.getUser().setRole(Role.HOST);

        userRepository.save(request.getUser());

        return mapToDto(hostRoleRequestRepository.save(request));
    }

    @Transactional
    public HostRoleRequestDto rejectRequest(Long requestId) {
        HostRoleRequest request = findRequestById(requestId);

        ensurePending(request);
        request.setStatus(HostRoleRequestStatus.REJECTED);
        request.setReviewedAt(LocalDateTime.now());

        return mapToDto(hostRoleRequestRepository.save(request));
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono uzytkownika o emailu: " + email));
    }

    private HostRoleRequest findRequestById(Long requestId) {
        return hostRoleRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono prosby o ID: " + requestId));
    }

    private void ensurePending(HostRoleRequest request) {
        if (request.getStatus() != HostRoleRequestStatus.PENDING) {
            throw new IllegalArgumentException("Ta prosba zostala juz rozpatrzona.");
        }
    }

    private HostRoleRequestDto mapToDto(HostRoleRequest request) {
        User user = request.getUser();

        return new HostRoleRequestDto(
                request.getId(),
                user.getId(),
                user.getName(),
                user.getEmail(),
                request.getStatus(),
                request.getCreatedAt(),
                request.getReviewedAt()
        );
    }
}
