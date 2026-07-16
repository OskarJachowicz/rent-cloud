package bnabd.backend.dto;

import bnabd.backend.entity.HostRoleRequestStatus;

import java.time.LocalDateTime;

public record HostRoleRequestDto(
        Long id,
        Long userId,
        String userName,
        String userEmail,
        HostRoleRequestStatus status,
        LocalDateTime createdAt,
        LocalDateTime reviewedAt
) {}
