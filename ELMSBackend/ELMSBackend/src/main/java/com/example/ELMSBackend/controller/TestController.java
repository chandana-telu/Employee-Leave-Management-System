package com.example.ELMSBackend.controller;

import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeaveTypeRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "http://localhost:4200")
public class TestController {
    
    private final UserRepository userRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    
    public TestController(UserRepository userRepository, LeaveTypeRepository leaveTypeRepository) {
        this.userRepository = userRepository;
        this.leaveTypeRepository = leaveTypeRepository;
    }
    
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    @GetMapping("/leave-types")
    public List<LeaveType> getAllLeaveTypes() {
        return leaveTypeRepository.findAll();
    }
    
    @GetMapping("/admin/stats")
    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalLeaveTypes", leaveTypeRepository.count());
        stats.put("activeUsers", userRepository.findAll().stream().filter(u -> "ACTIVE".equals(u.getStatus())).count());
        stats.put("adminCount", userRepository.findAll().stream().filter(u -> "ADMIN".equals(u.getRole())).count());
        stats.put("managerCount", userRepository.findAll().stream().filter(u -> "MANAGER".equals(u.getRole())).count());
        stats.put("employeeCount", userRepository.findAll().stream().filter(u -> "EMPLOYEE".equals(u.getRole())).count());
        return stats;
    }
}