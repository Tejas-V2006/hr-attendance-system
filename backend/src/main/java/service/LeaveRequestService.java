package com.hr.attendance.service;

import com.hr.attendance.entity.Employee;
import com.hr.attendance.entity.LeaveRequest;
import com.hr.attendance.entity.LeaveType;
import com.hr.attendance.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("PENDING", "APPROVED", "REJECTED", "CANCELLED");

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeService employeeService;
    private final LeaveTypeService leaveTypeService;

    public List<LeaveRequest> getAll(Long employeeId) {
        if (employeeId != null) {
            return leaveRequestRepository.findByEmployee_EmployeeIdOrderByFromDateDesc(employeeId);
        }
        return leaveRequestRepository.findAll();
    }

    public LeaveRequest getById(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Leave request not found with id: " + id));
    }

    public LeaveRequest create(LeaveRequest request) {
        validateDates(request);
        Employee emp = employeeService.getById(request.getEmployee().getEmployeeId());
        LeaveType type = leaveTypeService.getById(request.getLeaveType().getLeaveTypeId());

        if (leaveRequestRepository.existsOverlappingLeave(
                emp.getEmployeeId(), request.getFromDate(), request.getToDate(), null)) {
            throw new IllegalStateException("Overlapping leave request exists for this employee in the selected dates.");
        }

        long days = ChronoUnit.DAYS.between(request.getFromDate(), request.getToDate()) + 1;
        request.setEmployee(emp);
        request.setLeaveType(type);
        request.setTotalDays(BigDecimal.valueOf(days));
        request.setStatus("PENDING");
        return leaveRequestRepository.save(request);
    }

    public LeaveRequest update(Long id, LeaveRequest updated) {
        LeaveRequest existing = getById(id);
        validateDates(updated);

        String targetStatus = updated.getStatus() != null
                ? updated.getStatus().toUpperCase()
                : existing.getStatus();

        if (!ALLOWED_STATUSES.contains(targetStatus)) {
            throw new IllegalArgumentException("Invalid status: " + targetStatus);
        }

        Employee emp = employeeService.getById(updated.getEmployee().getEmployeeId());
        LeaveType type = leaveTypeService.getById(updated.getLeaveType().getLeaveTypeId());

        if (!"CANCELLED".equals(targetStatus) && !"REJECTED".equals(targetStatus)) {
            if (leaveRequestRepository.existsOverlappingLeave(
                    emp.getEmployeeId(), updated.getFromDate(), updated.getToDate(), id)) {
                throw new IllegalStateException("Overlapping leave request exists for this employee in the selected dates.");
            }
        }

        long days = ChronoUnit.DAYS.between(updated.getFromDate(), updated.getToDate()) + 1;
        existing.setEmployee(emp);
        existing.setLeaveType(type);
        existing.setFromDate(updated.getFromDate());
        existing.setToDate(updated.getToDate());
        existing.setTotalDays(BigDecimal.valueOf(days));
        existing.setReason(updated.getReason());
        existing.setStatus(targetStatus);
        existing.setReviewedBy(updated.getReviewedBy());
        existing.setReviewRemarks(updated.getReviewRemarks());
        return leaveRequestRepository.save(existing);
    }

    public void delete(Long id) {
        LeaveRequest existing = getById(id);
        leaveRequestRepository.delete(existing);
    }

    private void validateDates(LeaveRequest req) {
        if (req.getFromDate().isAfter(req.getToDate())) {
            throw new IllegalArgumentException("From date cannot be after To date.");
        }
    }
}