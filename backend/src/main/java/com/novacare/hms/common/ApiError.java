package com.novacare.hms.common;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import org.springframework.http.HttpStatus;

/**
 * Error response body used by every endpoint (see docs/PROJECT-SPEC.md, section 6).
 *
 * <pre>
 * { "timestamp": "2026-12-01T10:15:30", "status": 400, "error": "Bad Request",
 *   "message": "Validation failed", "path": "/api/v1/patient/appointments",
 *   "fieldErrors": { "date": "must be a future date" } }
 * </pre>
 *
 * {@code fieldErrors} is left out of the JSON when there are no field errors.
 */
public record ApiError(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        @JsonInclude(JsonInclude.Include.NON_EMPTY) Map<String, String> fieldErrors) {

    public static ApiError of(HttpStatus status, String message, String path, Clock clock) {
        return of(status, message, path, Map.of(), clock);
    }

    public static ApiError of(HttpStatus status, String message, String path,
                              Map<String, String> fieldErrors, Clock clock) {
        return new ApiError(
                LocalDateTime.now(clock).truncatedTo(ChronoUnit.SECONDS),
                status.value(),
                status.getReasonPhrase(),
                message,
                path,
                fieldErrors);
    }
}
