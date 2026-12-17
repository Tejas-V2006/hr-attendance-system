package com.hr.attendance.controller;

import com.hr.attendance.entity.LeaveRequest;
import com.hr.attendance.service.LeaveRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
@RequiredArgsConstructor
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    @GetMapping
    public List<LeaveRequest> getAll(@RequestParam(required = false) Long employeeId) {
        return leaveRequestService.getAll(employeeId);
    }

    @GetMapping("/{id}")
    public LeaveRequest getById(@PathVariable Long id) {
        return leaveRequestService.getById(id);
    }

    @PostMapping
    public ResponseEntity<LeaveRequest> create(@Valid @RequestBody LeaveRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leaveRequestService.create(request));
    }

    @PutMapping("/{id}")
    public LeaveRequest update(@PathVariable Long id, @Valid @RequestBody LeaveRequest request) {
        return leaveRequestService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        leaveRequestService.delete(id);
        return ResponseEntity.noContent().build();
    }
}