package bnabd.backend.dto;

public record ChangeEmailResponse(
        UserDto user,
        String token
) {}
