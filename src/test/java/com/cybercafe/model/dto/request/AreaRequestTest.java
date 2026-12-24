package com.cybercafe.model.dto.request;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class AreaRequestTest {

    private ValidatorFactory validatorFactory;
    private Validator validator;

    @BeforeEach
    void setUp() {
        this.validatorFactory = Validation.buildDefaultValidatorFactory();
        this.validator = this.validatorFactory.getValidator();
    }

    @AfterEach
    void tearDown() {
        this.validatorFactory.close();
    }

    @Test
    void validRequestHasNoViolations() {
        Set<ConstraintViolation<AreaRequest>> violations = this.validator.validate(
                new AreaRequest("Main Hall", 1));

        assertTrue(violations.isEmpty());
    }

    @Test
    void blankAreaNameIsRejected() {
        Set<ConstraintViolation<AreaRequest>> violations = this.validator.validate(
                new AreaRequest("   ", 1));

        assertTrue(this.hasViolation(violations, "areaName"));
    }

    @Test
    void negativeRoomTypeIsRejected() {
        Set<ConstraintViolation<AreaRequest>> violations = this.validator.validate(
                new AreaRequest("Main Hall", -1));

        assertTrue(this.hasViolation(violations, "roomType"));
    }

    @Test
    void areaNameOverOneHundredCharactersIsRejected() {
        Set<ConstraintViolation<AreaRequest>> violations = this.validator.validate(
                new AreaRequest("a".repeat(101), 1));

        assertTrue(this.hasViolation(violations, "areaName"));
    }

    private boolean hasViolation(Set<ConstraintViolation<AreaRequest>> violations, String property) {
        return violations.stream().anyMatch(violation ->
                violation.getPropertyPath().toString().equals(property));
    }
}
