package bnabd.backend.dto;

import java.time.LocalDateTime;

public record ConversationDto(
        Long propertyId,
        String propertyTitle,
        Long withUserId,
        String withUserName,
        String lastMessageContent,
        LocalDateTime lastMessageAt
) {}