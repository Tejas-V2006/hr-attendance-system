package com.hr.attendance.service;

import com.hr.attendance.entity.LeaveType;
import com.hr.attendance.repository.LeaveTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class LeaveTypeService {

    private final LeaveTypeRepository leaveTypeRepository;

    public List<LeaveType> getAll(String search) {
        if (search != null && !search.isBlank()) {
            return leaveTypeRepository
                    .findByLeaveNameContainingIgnoreCaseOrLeaveCodeContainingIgnoreCase(search, search);
        }
        return leaveTypeRepository.findAll();
    }

    public LeaveType getById(Long id) {
        return leaveTypeRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Leave type not found with id: " + id));
    }

    public LeaveType create(LeaveType leaveType) {
        if (leaveTypeRepository.existsByLeaveCodeIgnoreCase(leaveType.getLeaveCode())) {
            throw new IllegalStateException("Leave code already exists: " + leaveType.getLeaveCode());
        }
        if (leaveType.getActive() == null) {
            leaveType.setActive(true);
        }
        return leaveTypeRepository.save(leaveType);
    }

    public LeaveType update(Long id, LeaveType updated) {
        LeaveType existing = getById(id);
        existing.setLeaveCode(updated.getLeaveCode());
        existing.setLeaveName(updated.getLeaveName());
        existing.setAnnualQuota(updated.getAnnualQuota());
        existing.setDescription(updated.getDescription());
        if (updated.getActive() != null) {
            existing.setActive(updated.getActive());
        }
        return leaveTypeRepository.save(existing);
    }

    public void delete(Long id) {
        LeaveType existing = getById(id);
        leaveTypeRepository.delete(existing);
    }
}