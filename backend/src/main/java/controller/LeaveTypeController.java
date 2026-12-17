package com.hr.attendance.controller;

import com.hr.attendance.entity.LeaveType;
import com.hr.attendance.service.LeaveTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-types")
@RequiredArgsConstructor
public class LeaveTypeController {

    private final LeaveTypeService leaveTypeService;

    @GetMapping
    public List<LeaveType> getAll(@RequestParam(required = false) String search) {
        return leaveTypeService.getAll(search);
    }

    @GetMapping("/{id}")
    public LeaveType getById(@PathVariable Long id) {
        return leaveTypeService.getById(id);
    }

    @PostMapping
    public ResponseEntity<LeaveType> create(@Valid @RequestBody LeaveType leaveType) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leaveTypeService.create(leaveType));
    }

    @PutMapping("/{id}")
    public LeaveType update(@PathVariable Long id, @Valid @RequestBody LeaveType leaveType) {
        return leaveTypeService.update(id, leaveType);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        leaveTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}