package com.wipro.talentnext.student;

import static org.assertj.core.api.Assertions.assertThat;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class AuthControllerTest {
    private static final String SECRET = "a-local-test-signing-key-that-is-longer-than-forty-eight-bytes";
    private final AuthController auth = new AuthController(new BCryptPasswordEncoder(), SECRET, "admin-pass", "faculty-pass", "student-pass");

    @Test
    void issuesRoleClaimForValidAdministratorCredentials() {
        var response = auth.login(new AuthController.LoginRequest("admin", "admin-pass"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var body = (AuthController.TokenResponse) response.getBody();
        var parsedToken = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .build().parseSignedClaims(body.accessToken());
        var claims = parsedToken.getPayload();

        assertThat(parsedToken.getHeader().getAlgorithm()).isEqualTo("HS256");
        assertThat(claims.getSubject()).isEqualTo("admin");
        assertThat(claims.get("roles", java.util.List.class)).containsExactly("ADMIN");
        assertThat(body.studentId()).isNull();
    }

    @Test
    void rejectsIncorrectCredentials() {
        assertThat(auth.login(new AuthController.LoginRequest("admin", "wrong")).getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void issuesRoleClaimForFacultyCredentials() {
        var response = auth.login(new AuthController.LoginRequest("faculty", "faculty-pass"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var body = (AuthController.TokenResponse) response.getBody();
        var claims = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .build().parseSignedClaims(body.accessToken()).getPayload();

        assertThat(claims.getSubject()).isEqualTo("faculty");
        assertThat(claims.get("roles", java.util.List.class)).containsExactly("FACULTY");
    }

    @Test
    void issuesStudentRoleAndRecordIdForStudentCredentials() {
        var response = auth.login(new AuthController.LoginRequest("student", "student-pass"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var body = (AuthController.TokenResponse) response.getBody();
        var claims = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .build().parseSignedClaims(body.accessToken()).getPayload();

        assertThat(claims.get("roles", java.util.List.class)).containsExactly("STUDENT");
        assertThat(claims.get("studentId", Long.class)).isEqualTo(1L);
        assertThat(body.studentId()).isEqualTo(1L);
    }
}
