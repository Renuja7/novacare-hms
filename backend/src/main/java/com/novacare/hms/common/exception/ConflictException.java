package com.novacare.hms.common.exception;

/**
 * The request conflicts with existing data, for example a double booking
 * or an email that is already registered (HTTP 409).
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
