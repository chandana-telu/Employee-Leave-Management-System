package com.example.ELMSBackend.service;

import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class LeaveAutoRejectService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    
    public LeaveAutoRejectService(LeaveRequestRepository leaveRequestRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
    }
    
    @Scheduled(cron = "0 0 1 * * ?") // Run daily at 1 AM
    public void scheduledAutoReject() {
        autoRejectExpiredLeaves();
    }
    
    public void autoRejectExpiredLeaves() {
        LocalDate today = LocalDate.now();
        List<LeaveRequest> expiredRequests = leaveRequestRepository.findByStatusAndStartDateLessThan("PENDING", today);
        
        for (LeaveRequest request : expiredRequests) {
            request.setStatus("REJECTED");
            leaveRequestRepository.save(request);
        }
        
        if (!expiredRequests.isEmpty()) {
            System.out.println("Auto-rejected " + expiredRequests.size() + " expired leave requests");
        }
    }
}
