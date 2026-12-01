package com.novacare.hms.common.exception;

/**
 * A business rule was broken, for example "Doctor is not available at this time" (HTTP 400).
 */
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
