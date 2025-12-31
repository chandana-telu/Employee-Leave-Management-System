package com.example.ELMSBackend.service;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.dto.LeaveStatusUpdateDTO;
import com.example.ELMSBackend.entity.ApprovalLog;
import com.example.ELMSBackend.entity.LeaveBalance;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.repository.ApprovalLogRepository;
import com.example.ELMSBackend.repository.LeaveBalanceRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class ApprovalService {

    @Autowired
    private LeaveRequestRepository leaveRepo;

    @Autowired
    private LeaveBalanceRepository balanceRepo;
    
    @Autowired
    private ApprovalLogRepository logRepo;

    public LeaveRequest processLeave(
        Long requestId, LeaveStatusUpdateDTO dto) {
            LeaveRequest request = leaveRepo.findById(requestId)
                                        .orElseThrow();

            request.setStatus(dto.getAction());

            if("APPROVED".equals(dto.getAction())){
                LeaveBalance balance = balanceRepo
                                                .findByEmployeeIdAndLeaveTypeId(request.getEmployeeId(), request.getLeaveTypeId())
                                                .orElseThrow();
                
                balance.setRemainingDays(
                    balance.getRemainingDays() - request.getTotalDays());
                
                balanceRepo.save(balance);
            }

            ApprovalLog log = new ApprovalLog();

            log.setLeaveRequestId(requestId);
            log.setManagerId(dto.getManagerId());
            log.setAction(dto.getAction());
            log.setComments(dto.getComments());
            log.setActionTime(LocalDateTime.now());

            logRepo.save(log);

            return leaveRepo.save(request);
            
        }    
}
