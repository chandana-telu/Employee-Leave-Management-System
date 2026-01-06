package com.example.ELMSBackend.service;

import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Service
public class AdminDashboardService {
    
    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    
    public AdminDashboardService(UserRepository userRepository, LeaveRequestRepository leaveRequestRepository) {
        this.userRepository = userRepository;
        this.leaveRequestRepository = leaveRequestRepository;
    }
    
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        LocalDate today = LocalDate.now();
        
        // Total employees
        stats.put("totalEmployees", userRepository.count());
        
        // Pending requests
        stats.put("pendingRequests", leaveRequestRepository.countByStatus("PENDING"));
        
        // Employees on leave today
        stats.put("onLeaveToday", leaveRequestRepository.countByStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            "APPROVED", today, today));
        
        // Issues reported (placeholder - can be updated based on requirements)
        stats.put("issuesReported", 0);
        
        return stats;
    }
}