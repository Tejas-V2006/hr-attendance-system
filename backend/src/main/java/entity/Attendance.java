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

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
<<<<<<< HEAD
@Table(name = "attendance", uniqueConstraints = @UniqueConstraint(
        name = "uk_employee_attendance_date",
        columnNames = {"employee_id", "attendance_date"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Attendance {
=======
@Table(
    name = "attendance",
    uniqueConstraints = @UniqueConstraint(name = "uk_employee_attendance_date", columnNames = {"employee_id", "attendance_date"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attendance {

>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attendance_id")
    private Long attendanceId;

<<<<<<< HEAD
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

=======
    @NotNull(message = "Employee is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @NotNull(message = "Attendance date is required")
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;

    @Column(name = "check_in")
    private LocalTime checkIn;

    @Column(name = "check_out")
    private LocalTime checkOut;

<<<<<<< HEAD
    @Column(name = "attendance_status", nullable = false, length = 20)
    private String attendanceStatus;

    @Column(length = 255)
    private String remarks;
}
=======
    @NotBlank(message = "Attendance status is required")
    @Size(max = 20)
    @Column(name = "attendance_status", nullable = false, length = 20)
    private String attendanceStatus;

    @Size(max = 255)
    @Column(name = "remarks", length = 255)
    private String remarks;
}
>>>>>>> e6f114543c3ea715103b25c69f8f05f29c732595
