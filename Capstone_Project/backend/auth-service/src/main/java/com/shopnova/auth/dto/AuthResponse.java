package com.shopnova.auth.dto;

public class AuthResponse {
    private String token;
    private String tokenType = "Bearer";
    private UserDto user;
    private String message;

    public AuthResponse(String token, UserDto user, String message) {
        this.token = token;
        this.user = user;
        this.message = message;
    }

    public String getToken() { return token; }
    public String getTokenType() { return tokenType; }
    public UserDto getUser() { return user; }
    public String getMessage() { return message; }
}
