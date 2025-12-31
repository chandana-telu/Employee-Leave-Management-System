package com.example.ELMSBackend.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.dto.LeaveApplyDTO;
import com.example.ELMSBackend.entity.LeaveBalance;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.repository.LeaveBalanceRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class LeaveService {

    @Autowired
    private LeaveRequestRepository leaveRepo;

    @Autowired
    private LeaveBalanceRepository balanceRepo;

    public LeaveRequest applyLeave(LeaveApplyDTO dto){

        int days = (int) ChronoUnit.DAYS.between(dto.getStartDate(), dto.getEndDate()) + 1;

        LeaveBalance balance = balanceRepo.
                                    findByEmployeeIdAndLeaveTypeId(
                                        dto.getEmployeeId(), dto.getLeaveTypeId())
                                        .orElseThrow(() -> new RuntimeException("Balance not found"));

        
        if (balance.getRemainingDays() < days){
            throw new RuntimeException("Insufficient leave balance");
        }

        LeaveRequest request = new LeaveRequest();
        request.setEmployeeId(dto.getEmployeeId());
        request.setLeaveTypeId(dto.getLeaveTypeId());
        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setTotalDays(days);
        request.setReason(dto.getReason());
        request.setStatus("PENDING");
        request.setAppliedOn(LocalDate.now());

        return leaveRepo.save(request);
    }
    
}
