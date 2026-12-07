package com.helpdesk.dto;

import com.helpdesk.entity.Role;

public record AuthResponse(
    String token,
    String tokenType,
    Long id,
    String name,
    String email,
    Role role
) {}