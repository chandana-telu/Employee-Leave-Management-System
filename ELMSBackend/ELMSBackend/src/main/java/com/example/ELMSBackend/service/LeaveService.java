package com.example.ELMSBackend.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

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

    public LeaveRequest applyLeave(LeaveApplyDTO dto) {
        // Input validation
        validateLeaveRequest(dto);
        
        int days = (int) ChronoUnit.DAYS.between(dto.getStartDate(), dto.getEndDate()) + 1;
        
        if (days <= 0) {
            throw new IllegalArgumentException("Invalid date range");
        }

        LeaveBalance balance = balanceRepo
                .findByEmployeeIdAndLeaveTypeId(dto.getEmployeeId(), dto.getLeaveTypeId())
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));

        if (balance.getRemainingDays() < days) {
            throw new RuntimeException("Insufficient leave balance. Available: " + balance.getRemainingDays() + ", Required: " + days);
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
    
    private void validateLeaveRequest(LeaveApplyDTO dto) {
        if (dto.getStartDate() == null || dto.getEndDate() == null) {
            throw new IllegalArgumentException("Start and end dates are required");
        }
        if (dto.getStartDate().isAfter(dto.getEndDate())) {
            throw new IllegalArgumentException("Start date must be before end date");
        }
        if (dto.getEmployeeId() == null || dto.getLeaveTypeId() == null) {
            throw new IllegalArgumentException("Employee ID and Leave Type ID are required");
        }
    }

    public List<LeaveRequest> getEmployeeLeaves(Long employeeId) {
        return leaveRepo.findByEmployeeId(employeeId);
    }

    public void cancelLeave(Long requestId) {
        LeaveRequest request = leaveRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("Only PENDING leaves can be cancelled");
        }

        request.setStatus("CANCELLED");
        leaveRepo.save(request);
    }

    public List<LeaveRequest> getApprovedLeaves() {
        return leaveRepo.findByStatus("APPROVED");
    }

    public List<LeaveRequest> getPendingLeaves() {
        return leaveRepo.findByStatus("PENDING");
    }

    public List<LeaveBalance> getLeaveBalance(Long employeeId) {
        System.out.println("Getting leave balance for employee ID: " + employeeId);
        List<LeaveBalance> balances = balanceRepo.findByEmployeeId(employeeId);
        System.out.println("Found " + balances.size() + " leave balance records");
        for (LeaveBalance balance : balances) {
            System.out.println("Balance: " + balance.getLeaveTypeId() + ", Total: " + balance.getTotalDays() + ", Remaining: " + balance.getRemainingDays());
        }
        return balances;
    }
}
