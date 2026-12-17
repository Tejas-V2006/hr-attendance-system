package com.hr.attendance.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "leave_type")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_id")
    private Long leaveTypeId;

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