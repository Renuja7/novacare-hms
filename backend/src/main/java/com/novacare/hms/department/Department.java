package com.novacare.hms.department;

import com.novacare.hms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Hospital department. Never deleted: deactivated with {@code active = false}.
 */
@Entity
@Table(name = "departments")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Department extends BaseEntity {

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    /** Name of a lucide-react icon, for example "heart-pulse". */
    @Column(length = 50)
    private String icon;

    @Column(nullable = false)
    private boolean active = true;

    public Department(String name, String description, String icon) {
        this.name = name;
        this.description = description;
        this.icon = icon;
    }
}
