package com.hr.attendance.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "leave_type")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_id")
    private Long leaveTypeId;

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
