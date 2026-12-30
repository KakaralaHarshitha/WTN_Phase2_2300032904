package com.wipro.talentnext.student;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final PasswordEncoder passwords;
    private final SecretKey key;
    private final String adminPasswordHash;
    private final String facultyPasswordHash;
    private final String studentPasswordHash;

    public AuthController(PasswordEncoder passwords,
                          @Value("${app.jwt.secret}") String secret,
                          @Value("${app.auth.admin-password}") String adminPassword,
                          @Value("${app.auth.faculty-password}") String facultyPassword,
                          @Value("${app.auth.student-password}") String studentPassword) {
        this.passwords = passwords;
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.adminPasswordHash = passwords.encode(adminPassword);
        this.facultyPasswordHash = passwords.encode(facultyPassword);
        this.studentPasswordHash = passwords.encode(studentPassword);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String role;
        String expectedHash;
        if ("admin".equals(request.username())) {
            role = "ADMIN";
            expectedHash = adminPasswordHash;
        } else if ("faculty".equals(request.username())) {
            role = "FACULTY";
            expectedHash = facultyPasswordHash;
        } else if ("student".equals(request.username())) {
            role = "STUDENT";
            expectedHash = studentPasswordHash;
        } else {
            return ResponseEntity.status(401).build();
        }
        if (!passwords.matches(request.password(), expectedHash)) {
            return ResponseEntity.status(401).build();
        }
        Instant now = Instant.now();
        var claims = Jwts.builder().subject(request.username()).claim("roles", List.of(role));
        if ("STUDENT".equals(role)) claims.claim("studentId", 1L);
        String token = claims
                .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(3600)))
                .signWith(key, Jwts.SIG.HS256).compact();
        return ResponseEntity.ok(new TokenResponse(token, "Bearer", 3600, role,
                "STUDENT".equals(role) ? 1L : null));
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record TokenResponse(String accessToken, String tokenType, long expiresIn, String role, Long studentId) {}
}
