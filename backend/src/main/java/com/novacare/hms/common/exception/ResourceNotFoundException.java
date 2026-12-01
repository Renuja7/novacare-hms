package com.novacare.hms.common.exception;

/**
 * The requested resource does not exist (HTTP 404).
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    /** Example: {@code new ResourceNotFoundException("Doctor", 5)} gives "Doctor not found with id 5". */
    public ResourceNotFoundException(String resourceName, Object id) {
        super(resourceName + " not found with id " + id);
    }
}
