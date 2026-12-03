package org.example.spring_kr2.dto;

import org.example.spring_kr2.model.UserRole;
import java.time.OffsetDateTime;

public record UserMeResponse(
        Integer id,
        String login,
        String fio,
        String email,
        UserRole role,
        Boolean isActive,
        OffsetDateTime passwordUpdateDate
) {}