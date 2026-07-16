package bnabd.backend.dto;

import bnabd.backend.entity.Role;
import java.util.List;

public record UserDto(
        Long id,
        String name,
        String email,
        Role role,
        boolean isActive,
        List<PropertyDto> favoriteProperties
) {}