package com.novacare.hms.department.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Create or update a department (admin).
 *
 * @param icon optional lucide-react icon name in kebab-case, for example "heart-pulse"
 */
public record DepartmentRequest(

        @NotBlank
        @Size(max = 80)
        String name,

        @Size(max = 2000)
        String description,

        @Size(max = 50)
        @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$",
                message = "must be a lowercase icon name like heart-pulse")
        String icon) {
}
