package com.wipro.talentnext.marks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

class MarkControllerTest {
    private final MarkRepository marks = mock(MarkRepository.class);
    private final MarkController controller = new MarkController(
            marks, mock(StudentLookup.class), mock(CourseLookup.class), mock(MarkEventProducer.class));

    @Test
    void studentCanReadOnlyOwnMarks() {
        Jwt jwt = Jwt.withTokenValue("token").header("alg", "HS256")
                .claim("roles", List.of("STUDENT")).claim("studentId", 1L).build();
        when(marks.findByStudentId(1L)).thenReturn(List.of());

        assertThat(controller.byStudent(1L, jwt)).isEmpty();
        assertThatThrownBy(() -> controller.byStudent(2L, jwt))
                .isInstanceOf(ResponseStatusException.class)
                .extracting(error -> ((ResponseStatusException) error).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
    }
}
