package com.example.ELMSBackend.service;

import org.springframework.stereotype.Service;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.repository.LeaveTypeRepository;
import java.util.List;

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
        return leaveTypeRepository.save(leaveType);
    }

    public void deleteAllLeaveTypes() {
        leaveTypeRepository.deleteAll();
    }

    public void deleteLeaveType(Long id) {
        leaveTypeRepository.deleteById(id);
    }
}