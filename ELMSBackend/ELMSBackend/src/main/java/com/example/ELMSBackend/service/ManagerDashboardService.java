package com.example.ELMSBackend.service;

import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ManagerDashboardService {
    
    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    
    public ManagerDashboardService(UserRepository userRepository, LeaveRequestRepository leaveRequestRepository) {
        this.userRepository = userRepository;
        this.leaveRequestRepository = leaveRequestRepository;
    }
    
    public Map<String, Object> getDashboardStats(Long managerId) {
        Map<String, Object> stats = new HashMap<>();
        LocalDate today = LocalDate.now();
        
        // Get team member IDs
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(java.util.stream.Collectors.toList());
        
        System.out.println("DEBUG: Manager ID: " + managerId);
        System.out.println("DEBUG: Team members found: " + teamMembers.size());
        teamMembers.forEach(member -> System.out.println("  - " + member.getName() + " (ID: " + member.getId() + ")"));
        
        // Team-specific pending approvals
        long pendingCount = teamMemberIds.isEmpty() ? 0 : 
            leaveRequestRepository.findByEmployeeIdInAndStatus(teamMemberIds, "PENDING").size();
        stats.put("pendingApprovals", pendingCount);
        
        // Team members count
        stats.put("teamMembers", teamMembers.size());
        
        // Team members on leave today
        long onLeaveToday = teamMemberIds.isEmpty() ? 0 :
            leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                teamMemberIds, "APPROVED", today, today).size();
        stats.put("onLeaveToday", onLeaveToday);
        
        // Upcoming team leaves (next 7 days)
        LocalDate nextWeek = today.plusDays(7);
        long upcomingLeaves = teamMemberIds.isEmpty() ? 0 :
            leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateBetween(
                teamMemberIds, "APPROVED", today.plusDays(1), nextWeek).size();
        stats.put("upcomingLeaves", upcomingLeaves);
        
        return stats;
    }
}