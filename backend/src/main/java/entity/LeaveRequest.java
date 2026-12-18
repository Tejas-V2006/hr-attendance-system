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
import java.time.LocalDate;

@Entity
@Table(name = "leave_request")
<<<<<<< HEAD
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequest {
=======
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaveRequest {

>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_request_id")
    private Long leaveRequestId;

<<<<<<< HEAD
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "leave_type_id", nullable = false)
    private LeaveType leaveType;

    @Column(name = "from_date", nullable = false)
    private LocalDate fromDate;

    @Column(name = "to_date", nullable = false)
    private LocalDate toDate;

    @Column(name = "total_days", nullable = false, precision = 5, scale = 1)
    private BigDecimal totalDays;

    @Column(nullable = false, length = 255)
    private String reason;

    @Column(length = 20)
    private String status = "PENDING";

    @Column(name = "reviewed_by", length = 100)
    private String reviewedBy;

    @Column(name = "review_remarks", length = 255)
    private String reviewRemarks;
}
=======
    @NotNull(message = "Employee is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @NotNull(message = "Leave type is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "leave_type_id", nullable = false)
    private LeaveType leaveType;

    @NotNull(message = "From date is required")
    @Column(name = "from_date", nullable = false)
    private LocalDate fromDate;

    @NotNull(message = "To date is required")
    @Column(name = "to_date", nullable = false)
    private LocalDate toDate;

    @NotNull
    @DecimalMin(value = "0.5")
    @Column(name = "total_days", nullable = false, precision = 5, scale = 1)
    private BigDecimal totalDays;

   
    @Size(max = 255)
    @Column(name = "reason", nullable = false, length = 255)
    private String reason;

    @NotBlank
    @Column(name = "status", nullable = false, length = 20)
    private String status = "PENDING";

    @Size(max = 100)
    @Column(name = "reviewed_by", length = 100)
    private String reviewedBy;

    @Size(max = 255)
    @Column(name = "review_remarks", length = 255)
    private String reviewRemarks;
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
