package com.example.ELMSBackend.service;

import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.entity.LeaveBalance;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeaveBalanceRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ManagerService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveTypeService leaveTypeService;
    
    public ManagerService(LeaveRequestRepository leaveRequestRepository, 
                         UserRepository userRepository,
                         LeaveBalanceRepository leaveBalanceRepository,
                         LeaveTypeService leaveTypeService) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.userRepository = userRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.leaveTypeService = leaveTypeService;
    }
    
    public List<Map<String, Object>> getTeamPendingLeaves(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        List<LeaveRequest> pendingLeaves = leaveRequestRepository.findByEmployeeIdInAndStatus(teamMemberIds, "PENDING");
        
        return pendingLeaves.stream().map(leave -> {
            User employee = teamMembers.stream().filter(u -> u.getId().equals(leave.getEmployeeId())).findFirst().orElse(null);
            List<LeaveBalance> balances = leaveBalanceRepository.findByEmployeeId(leave.getEmployeeId());
            LeaveBalance balance = balances.isEmpty() ? null : balances.get(0);
            
            Map<String, Object> leaveData = new HashMap<>();
            leaveData.put("id", leave.getId());
            leaveData.put("employeeId", leave.getEmployeeId());
            leaveData.put("employeeName", employee != null ? employee.getName() : "Unknown");
            leaveData.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            leaveData.put("startDate", leave.getStartDate());
            leaveData.put("endDate", leave.getEndDate());
            leaveData.put("totalDays", leave.getTotalDays());
            leaveData.put("reason", leave.getReason());
            leaveData.put("appliedOn", leave.getAppliedOn());
            leaveData.put("status", leave.getStatus());
            leaveData.put("remainingBalance", balance != null ? balance.getRemainingDays() : 0);
            
            // Check for overlapping leaves
            List<LeaveRequest> overlapping = getOverlappingLeaves(leave.getStartDate(), leave.getEndDate(), teamMemberIds, leave.getId());
            leaveData.put("hasOverlap", !overlapping.isEmpty());
            leaveData.put("overlappingCount", overlapping.size());
            
            return leaveData;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getAllTeamLeaves(Long managerId) {
        System.out.println("DEBUG: getAllTeamLeaves called for manager ID: " + managerId);
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        System.out.println("DEBUG: Team member IDs: " + teamMemberIds);
        
        // Auto-reject expired pending requests
        autoRejectExpiredRequests(teamMemberIds);
        
        // Only show upcoming leaves (start date >= today)
        LocalDate today = LocalDate.now();
        List<LeaveRequest> upcomingLeaves = leaveRequestRepository.findByEmployeeIdInAndStartDateGreaterThanEqualOrderByAppliedOnDesc(teamMemberIds, today);
        System.out.println("DEBUG: Found " + upcomingLeaves.size() + " upcoming leaves");
        
        return upcomingLeaves.stream().map(leave -> {
            System.out.println("DEBUG: Processing leave ID " + leave.getId() + " with leaveTypeId: " + leave.getLeaveTypeId());
            User employee = teamMembers.stream().filter(u -> u.getId().equals(leave.getEmployeeId())).findFirst().orElse(null);
            List<LeaveBalance> balances = leaveBalanceRepository.findByEmployeeId(leave.getEmployeeId());
            LeaveBalance balance = balances.isEmpty() ? null : balances.get(0);
            
            Map<String, Object> leaveData = new HashMap<>();
            leaveData.put("id", leave.getId());
            leaveData.put("employeeId", leave.getEmployeeId());
            leaveData.put("employeeName", employee != null ? employee.getName() : "Unknown");
            leaveData.put("leaveTypeId", leave.getLeaveTypeId());
            String leaveTypeName = getLeaveTypeName(leave.getLeaveTypeId());
            System.out.println("DEBUG: Leave type name resolved to: " + leaveTypeName);
            leaveData.put("leaveType", leaveTypeName);
            leaveData.put("startDate", leave.getStartDate());
            leaveData.put("endDate", leave.getEndDate());
            leaveData.put("totalDays", leave.getTotalDays());
            leaveData.put("reason", leave.getReason());
            leaveData.put("appliedOn", leave.getAppliedOn());
            leaveData.put("status", leave.getStatus());
            leaveData.put("remainingBalance", balance != null ? balance.getRemainingDays() : 0);
            
            // Check for overlapping leaves
            List<LeaveRequest> overlapping = getOverlappingLeaves(leave.getStartDate(), leave.getEndDate(), teamMemberIds, leave.getId());
            leaveData.put("hasOverlap", !overlapping.isEmpty());
            leaveData.put("overlappingCount", overlapping.size());
            
            return leaveData;
        }).collect(Collectors.toList());
    }
    
    private void autoRejectExpiredRequests(List<Long> teamMemberIds) {
        LocalDate today = LocalDate.now();
        List<LeaveRequest> expiredPendingRequests = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThan(teamMemberIds, "PENDING", today);
        
        for (LeaveRequest request : expiredPendingRequests) {
            request.setStatus("REJECTED");
            leaveRequestRepository.save(request);
        }
    }
    
    public List<Map<String, Object>> getTeamLeavesToday(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        LocalDate today = LocalDate.now();
        List<LeaveRequest> todayLeaves = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            teamMemberIds, "APPROVED", today, today);
        
        return todayLeaves.stream().map(leave -> {
            User employee = teamMembers.stream().filter(u -> u.getId().equals(leave.getEmployeeId())).findFirst().orElse(null);
            Map<String, Object> leaveData = new HashMap<>();
            leaveData.put("employeeName", employee != null ? employee.getName() : "Unknown");
            leaveData.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            leaveData.put("endDate", leave.getEndDate());
            return leaveData;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getTeamUpcomingLeaves(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        LocalDate today = LocalDate.now();
        LocalDate nextWeek = today.plusDays(7);
        List<LeaveRequest> upcomingLeaves = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateBetween(
            teamMemberIds, "APPROVED", today.plusDays(1), nextWeek);
        
        return upcomingLeaves.stream().map(leave -> {
            User employee = teamMembers.stream().filter(u -> u.getId().equals(leave.getEmployeeId())).findFirst().orElse(null);
            Map<String, Object> leaveData = new HashMap<>();
            leaveData.put("employeeName", employee != null ? employee.getName() : "Unknown");
            leaveData.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            leaveData.put("startDate", leave.getStartDate());
            leaveData.put("endDate", leave.getEndDate());
            leaveData.put("totalDays", leave.getTotalDays());
            return leaveData;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getTeamCalendarData(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        // Include manager's own leaves
        teamMemberIds.add(managerId);
        
        LocalDate startDate = LocalDate.now().withDayOfMonth(1);
        LocalDate endDate = startDate.plusMonths(2).withDayOfMonth(startDate.plusMonths(2).lengthOfMonth());
        
        // Only show APPROVED leaves in calendar
        List<LeaveRequest> calendarLeaves = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            teamMemberIds, "APPROVED", endDate, startDate);
        
        return calendarLeaves.stream().map(leave -> {
            User employee = userRepository.findById(leave.getEmployeeId()).orElse(null);
            Map<String, Object> calendarEvent = new HashMap<>();
            calendarEvent.put("id", leave.getId());
            calendarEvent.put("title", (employee != null ? employee.getName() : "Unknown") + " - " + getLeaveTypeName(leave.getLeaveTypeId()));
            calendarEvent.put("start", leave.getStartDate());
            calendarEvent.put("end", leave.getEndDate());
            calendarEvent.put("color", getLeaveTypeColor(leave.getLeaveTypeId()));
            calendarEvent.put("employeeName", employee != null ? employee.getName() : "Unknown");
            calendarEvent.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            return calendarEvent;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getTeamCalendarForEmployee(Long employeeId) {
        User employee = userRepository.findById(employeeId).orElse(null);
        if (employee == null || employee.getManagerId() == null) {
            return new ArrayList<>();
        }
        
        // Get all team members with same manager (peers)
        List<User> teamMembers = userRepository.findByManagerId(employee.getManagerId());
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        // Include manager's leaves too
        teamMemberIds.add(employee.getManagerId());
        
        LocalDate startDate = LocalDate.now().withDayOfMonth(1);
        LocalDate endDate = startDate.plusMonths(2).withDayOfMonth(startDate.plusMonths(2).lengthOfMonth());
        
        List<LeaveRequest> calendarLeaves = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            teamMemberIds, "APPROVED", endDate, startDate);
        
        return calendarLeaves.stream().map(leave -> {
            User emp = userRepository.findById(leave.getEmployeeId()).orElse(null);
            Map<String, Object> calendarEvent = new HashMap<>();
            calendarEvent.put("id", leave.getId());
            calendarEvent.put("title", (emp != null ? emp.getName() : "Unknown") + " - " + getLeaveTypeName(leave.getLeaveTypeId()));
            calendarEvent.put("start", leave.getStartDate());
            calendarEvent.put("end", leave.getEndDate());
            calendarEvent.put("color", getLeaveTypeColor(leave.getLeaveTypeId()));
            calendarEvent.put("employeeName", emp != null ? emp.getName() : "Unknown");
            calendarEvent.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            return calendarEvent;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getTeamMembers(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        System.out.println("DEBUG: Manager ID " + managerId + " has " + teamMembers.size() + " team members:");
        for (User member : teamMembers) {
            System.out.println("  - " + member.getName() + " (ID: " + member.getId() + ", Manager ID: " + member.getManagerId() + ")");
        }
        
        return teamMembers.stream().map(member -> {
            List<LeaveBalance> balances = leaveBalanceRepository.findByEmployeeId(member.getId());
            LeaveBalance balance = balances.isEmpty() ? null : balances.get(0);
            Map<String, Object> memberData = new HashMap<>();
            memberData.put("id", member.getId());
            memberData.put("name", member.getName());
            memberData.put("email", member.getEmail());
            memberData.put("department", member.getDepartment());
            memberData.put("status", member.getStatus());
            memberData.put("remainingLeaves", balance != null ? balance.getRemainingDays() : 0);
            memberData.put("totalLeaves", balance != null ? balance.getTotalDays() : 0);
            return memberData;
        }).collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getEmployeeLeaveHistory(Long employeeId) {
        List<LeaveRequest> leaveHistory = leaveRequestRepository.findByEmployeeIdOrderByAppliedOnDesc(employeeId);
        
        return leaveHistory.stream().map(leave -> {
            Map<String, Object> historyData = new HashMap<>();
            historyData.put("id", leave.getId());
            historyData.put("leaveType", getLeaveTypeName(leave.getLeaveTypeId()));
            historyData.put("startDate", leave.getStartDate());
            historyData.put("endDate", leave.getEndDate());
            historyData.put("totalDays", leave.getTotalDays());
            historyData.put("reason", leave.getReason());
            historyData.put("status", leave.getStatus());
            historyData.put("appliedOn", leave.getAppliedOn());
            return historyData;
        }).collect(Collectors.toList());
    }
    
    public void approveLeave(Long leaveId, String comments) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));
        
        // Update leave balance BEFORE changing status
        Optional<LeaveBalance> balanceOpt = leaveBalanceRepository
            .findByEmployeeIdAndLeaveTypeId(leave.getEmployeeId(), leave.getLeaveTypeId());
        
        if (balanceOpt.isPresent()) {
            LeaveBalance balance = balanceOpt.get();
            balance.setRemainingDays(balance.getRemainingDays() - leave.getTotalDays());
            leaveBalanceRepository.save(balance);
        }
        
        leave.setStatus("APPROVED");
        leaveRequestRepository.save(leave);
    }
    
    public void rejectLeave(Long leaveId, String comments) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));
        
        leave.setStatus("REJECTED");
        leaveRequestRepository.save(leave);
    }
    
    public Map<String, Object> getTeamLeaveSummary(Long managerId) {
        List<User> teamMembers = userRepository.findByManagerId(managerId);
        List<Long> teamMemberIds = teamMembers.stream().map(User::getId).collect(Collectors.toList());
        
        LocalDate startOfMonth = LocalDate.now().withDayOfMonth(1);
        LocalDate endOfMonth = startOfMonth.plusMonths(1).minusDays(1);
        
        List<LeaveRequest> monthlyLeaves = leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateBetween(
            teamMemberIds, "APPROVED", startOfMonth, endOfMonth);
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalTeamMembers", teamMembers.size());
        summary.put("monthlyLeavesTaken", monthlyLeaves.size());
        summary.put("totalDaysThisMonth", monthlyLeaves.stream().mapToInt(LeaveRequest::getTotalDays).sum());
        
        // Team availability calculation
        int workingDays = 22; // Approximate working days in a month
        int totalWorkingDays = teamMembers.size() * workingDays;
        int leaveDays = monthlyLeaves.stream().mapToInt(LeaveRequest::getTotalDays).sum();
        double availability = ((double)(totalWorkingDays - leaveDays) / totalWorkingDays) * 100;
        summary.put("teamAvailability", Math.round(availability * 100.0) / 100.0);
        
        return summary;
    }
    
    public List<Map<String, Object>> getLeaveTypes() {
        return leaveTypeService.getAllLeaveTypes().stream()
            .map(type -> {
                Map<String, Object> typeMap = new HashMap<>();
                typeMap.put("id", type.getId());
                typeMap.put("name", type.getName());
                return typeMap;
            })
            .collect(Collectors.toList());
    }
    
    private List<LeaveRequest> getOverlappingLeaves(LocalDate startDate, LocalDate endDate, List<Long> teamMemberIds, Long excludeLeaveId) {
        return leaveRequestRepository.findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            teamMemberIds, "APPROVED", endDate, startDate)
            .stream()
            .filter(leave -> !leave.getId().equals(excludeLeaveId))
            .collect(Collectors.toList());
    }
    
    private String getLeaveTypeName(Long leaveTypeId) {
        System.out.println("DEBUG: Looking up leave type for ID: " + leaveTypeId);
        String typeName = leaveTypeService.getAllLeaveTypes().stream()
            .filter(type -> {
                System.out.println("DEBUG: Comparing type ID " + type.getId() + " with " + leaveTypeId);
                return type.getId().equals(leaveTypeId);
            })
            .map(type -> {
                System.out.println("DEBUG: Found matching type: " + type.getName());
                return type.getName();
            })
            .findFirst()
            .orElse("Other");
        System.out.println("DEBUG: Returning leave type name: " + typeName);
        return typeName;
    }
    
    private String getLeaveTypeColor(Long leaveTypeId) {
        String typeName = getLeaveTypeName(leaveTypeId);
        switch (typeName) {
            case "Annual Leave": return "#3498db";
            case "Sick Leave": return "#e74c3c";
            case "Casual Leave": return "#f39c12";
            case "Maternity Leave": return "#e91e63";
            case "Paternity Leave": return "#9c27b0";
            case "Unpaid Leave": return "#95a5a6";
            default: return "#95a5a6";
        }
    }
}