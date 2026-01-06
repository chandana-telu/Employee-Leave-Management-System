package com.example.ELMSBackend.controller;

import com.example.ELMSBackend.service.ManagerDashboardService;
import com.example.ELMSBackend.service.ManagerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager")
@CrossOrigin(origins = "http://localhost:4200")
public class ManagerController {
    
    private final ManagerDashboardService dashboardService;
    private final ManagerService managerService;
    
    public ManagerController(ManagerDashboardService dashboardService, ManagerService managerService) {
        this.dashboardService = dashboardService;
        this.managerService = managerService;
    }
    
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(@RequestParam Long managerId) {
        return ResponseEntity.ok(dashboardService.getDashboardStats(managerId));
    }
    
    @GetMapping("/team/leaves/pending")
    public ResponseEntity<List<Map<String, Object>>> getTeamPendingLeaves(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamPendingLeaves(managerId));
    }
    
    @GetMapping("/team/leaves")
    public ResponseEntity<List<Map<String, Object>>> getAllTeamLeaves(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getAllTeamLeaves(managerId));
    }
    
    @GetMapping("/team/leaves/today")
    public ResponseEntity<List<Map<String, Object>>> getTeamLeavesToday(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamLeavesToday(managerId));
    }
    
    @GetMapping("/team/leaves/upcoming")
    public ResponseEntity<List<Map<String, Object>>> getTeamUpcomingLeaves(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamUpcomingLeaves(managerId));
    }
    
    @GetMapping("/team/calendar")
    public ResponseEntity<List<Map<String, Object>>> getTeamCalendar(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamCalendarData(managerId));
    }
    
    @GetMapping("/team/members")
    public ResponseEntity<List<Map<String, Object>>> getTeamMembers(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamMembers(managerId));
    }
    
    @GetMapping("/team/member/{employeeId}/leaves")
    public ResponseEntity<List<Map<String, Object>>> getEmployeeLeaveHistory(@PathVariable Long employeeId) {
        return ResponseEntity.ok(managerService.getEmployeeLeaveHistory(employeeId));
    }
    
    @PostMapping("/leaves/{leaveId}/approve")
    public ResponseEntity<String> approveLeave(@PathVariable Long leaveId, @RequestBody(required = false) Map<String, String> body) {
        String comments = body != null ? body.get("comments") : "";
        managerService.approveLeave(leaveId, comments);
        return ResponseEntity.ok("Leave approved successfully");
    }
    
    @PostMapping("/leaves/{leaveId}/reject")
    public ResponseEntity<String> rejectLeave(@PathVariable Long leaveId, @RequestBody Map<String, String> body) {
        String comments = body.get("comments");
        managerService.rejectLeave(leaveId, comments);
        return ResponseEntity.ok("Leave rejected successfully");
    }
    
    @GetMapping("/reports/team-summary")
    public ResponseEntity<Map<String, Object>> getTeamLeaveSummary(@RequestParam Long managerId) {
        return ResponseEntity.ok(managerService.getTeamLeaveSummary(managerId));
    }
}