package com.example.ELMSBackend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.entity.User;
import java.util.Map;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "http://localhost:4200")
public class DebugController {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @GetMapping("/users")
    public Map<String, Object> checkUsers() {
        return Map.of(
            "userCount", userRepository.count(),
            "users", userRepository.findAll().stream()
                .map(user -> Map.of(
                    "email", user.getEmail(),
                    "role", user.getRole()
                ))
                .toList()
        );
    }
    
    @PostMapping("/recreate-users")
    public Map<String, Object> recreateUsers() {
        try {
            // Delete all existing users
            userRepository.deleteAll();
            
            // Create new users with proper password encoding
            // Admin Users
            createUserWithEncoding("admin@nexustech.com", "Admin@2024", "ADMIN", "System Administrator", "IT");
            createUserWithEncoding("david.rodriguez@nexustech.com", "David@2024", "ADMIN", "David Rodriguez", "IT");
            createUserWithEncoding("lisa.chen@nexustech.com", "Lisa@2024", "ADMIN", "Lisa Chen", "Operations");
            
            // Manager Users
            createUserWithEncoding("michael.thompson@nexustech.com", "Michael@123", "MANAGER", "Michael Thompson", "Engineering");
            createUserWithEncoding("sarah.wilson@nexustech.com", "Sarah@456", "MANAGER", "Sarah Wilson", "Marketing");
            
            // Employee Users
            createUserWithEncoding("john.doe@nexustech.com", "John@789", "EMPLOYEE", "John Doe", "Engineering");
            createUserWithEncoding("jane.smith@nexustech.com", "Jane@321", "EMPLOYEE", "Jane Smith", "Engineering");
            createUserWithEncoding("mike.johnson@nexustech.com", "Mike@654", "EMPLOYEE", "Mike Johnson", "Marketing");
            createUserWithEncoding("emily.davis@nexustech.com", "Emily@987", "EMPLOYEE", "Emily Davis", "HR");
            createUserWithEncoding("robert.brown@nexustech.com", "Robert@147", "EMPLOYEE", "Robert Brown", "Finance");
            
            return Map.of(
                "success", true,
                "message", "All users recreated successfully",
                "userCount", userRepository.count()
            );
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }
    
    @PostMapping("/test-auth-service")
    public Map<String, Object> testAuthService(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("username");
            String password = request.get("password");
            
            // Check if user exists
            var userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                return Map.of("error", "User not found", "email", email);
            }
            
            return Map.of(
                "userExists", true,
                "email", email,
                "hasPassword", userOpt.get().getPassword() != null,
                "passwordLength", userOpt.get().getPassword().length()
            );
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }
    
    @PostMapping("/login-test")
    public Map<String, Object> testLogin(@RequestBody Map<String, String> data) {
        return Map.of(
            "received", data,
            "email", data.get("email"),
            "password", data.get("password"),
            "status", "success"
        );
    }
    
    private void createUserWithEncoding(String email, String password, String role, String name, String department) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setDepartment(department);
        user.setStatus("ACTIVE");
        userRepository.save(user);
    }
}