package bnabd.backend.controller;

import bnabd.backend.dto.HostRoleRequestDto;
import bnabd.backend.service.HostRoleRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/host-role-requests")
@RequiredArgsConstructor
public class AdminHostRoleRequestController {

    private final HostRoleRequestService hostRoleRequestService;

    @GetMapping
    public ResponseEntity<List<HostRoleRequestDto>> getRequests() {
        return ResponseEntity.ok(hostRoleRequestService.getAllRequests());
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<HostRoleRequestDto> approveRequest(@PathVariable Long id) {
        return ResponseEntity.ok(hostRoleRequestService.approveRequest(id));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<HostRoleRequestDto> rejectRequest(@PathVariable Long id) {
        return ResponseEntity.ok(hostRoleRequestService.rejectRequest(id));
    }
}
