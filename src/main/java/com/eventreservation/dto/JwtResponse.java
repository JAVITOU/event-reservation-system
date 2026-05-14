package com.eventreservation.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String refreshToken;
    private String type = "Bearer";
    private Long id;
    private String username;

    public JwtResponse(String token, String refreshToken, Long id, String username) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.id = id;
        this.username = username;
    }
}