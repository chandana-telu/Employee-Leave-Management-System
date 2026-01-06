package com.example.ELMSBackend.service;

import org.springframework.stereotype.Service;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.repository.LeaveTypeRepository;
import java.util.List;
import java.util.Optional;

@Service
public class LeaveTypeService {

    private final LeaveTypeRepository leaveTypeRepository;

    public LeaveTypeService(LeaveTypeRepository leaveTypeRepository) {
        this.leaveTypeRepository = leaveTypeRepository;
    }

    public List<LeaveType> getAllLeaveTypes() {
        return leaveTypeRepository.findAll();
    }

    public LeaveType saveLeaveType(LeaveType leaveType) {
        if (leaveType.getId() != null) {
            // For updates, check if entity exists
            Optional<LeaveType> existing = leaveTypeRepository.findById(leaveType.getId());
            if (existing.isPresent()) {
                LeaveType existingType = existing.get();
                existingType.setName(leaveType.getName());
                existingType.setMaxDaysPerYear(leaveType.getMaxDaysPerYear());
                existingType.setPaid(leaveType.isPaid());
                existingType.setCarryForward(leaveType.isCarryForward());
                existingType.setRequiresDocument(leaveType.isRequiresDocument());
                return leaveTypeRepository.save(existingType);
            }
        }
        return leaveTypeRepository.save(leaveType);
    }

    public void deleteAllLeaveTypes() {
        leaveTypeRepository.deleteAll();
    }

    public void deleteLeaveType(Long id) {
        leaveTypeRepository.deleteById(id);
    }
}