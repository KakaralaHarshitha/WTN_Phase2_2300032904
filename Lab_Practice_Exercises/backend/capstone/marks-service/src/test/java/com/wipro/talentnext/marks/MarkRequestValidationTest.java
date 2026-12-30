package com.wipro.talentnext.marks;

import static org.assertj.core.api.Assertions.assertThat;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;

class MarkRequestValidationTest {
    private final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
    private final Validator validator = factory.getValidator();

    @Test
    void rejectsScoreAboveMaximum() {
        var violations = validator.validate(new MarkController.MarkRequest(1L, 2L, "Quiz", 21, 20));
        assertThat(violations).anySatisfy(violation ->
                assertThat(violation.getMessage()).isEqualTo("score must not exceed maxScore"));
    }

    @Test
    void acceptsScoreAtMaximum() {
        assertThat(validator.validate(new MarkController.MarkRequest(1L, 2L, "Quiz", 20, 20))).isEmpty();
    }
}
