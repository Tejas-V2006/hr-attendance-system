package com.hr.attendance.entity;

import jakarta.persistence.*;
<<<<<<< HEAD
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
=======
import jakarta.validation.constraints.*;
import lombok.*;
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595

import java.math.BigDecimal;

@Entity
@Table(name = "leave_type")
<<<<<<< HEAD
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveType {
=======
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveType {

>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_id")
    private Long leaveTypeId;

<<<<<<< HEAD
    @Column(name = "leave_code", nullable = false, unique = true, length = 20)
    private String leaveCode;

    @Column(name = "leave_name", nullable = false, length = 100)
    private String leaveName;

    @Column(name = "annual_quota", nullable = false, precision = 5, scale = 1)
    private BigDecimal annualQuota;

    @Column(length = 255)
    private String description;

    @Column(nullable = false)
    private Boolean active = true;
}
=======
    @NotBlank(message = "Leave code is required")
    @Size(max = 20)
    @Column(name = "leave_code", nullable = false, unique = true, length = 20)
    private String leaveCode;

    @NotBlank(message = "Leave name is required")
    @Size(max = 100)
    @Column(name = "leave_name", nullable = false, length = 100)
    private String leaveName;

    @NotNull(message = "Annual quota is required")
    @DecimalMin(value = "0.5", message = "Annual quota must be at least 0.5")
    @Digits(integer = 4, fraction = 1)
    @Column(name = "annual_quota", nullable = false, precision = 5, scale = 1)
    private BigDecimal annualQuota;

    @Size(max = 255)
    @Column(name = "description", length = 255)
    private String description;

    @NotNull
    @Column(name = "active", nullable = false)
    private Boolean active = true;
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
