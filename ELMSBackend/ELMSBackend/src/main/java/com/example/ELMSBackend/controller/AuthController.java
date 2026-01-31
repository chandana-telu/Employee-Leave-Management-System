package com.example.ELMSBackend.controller;

import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.service.UserService;
import com.example.ELMSBackend.util.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {
    private final UserService userService;
    private final JwtUtil jwtUtil;

    public AuthController(UserService userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        try {
            System.out.println("Login request received: " + loginData);
            
            String email = loginData.get("username");
            if (email == null) {
                email = loginData.get("email"); // Try both field names
            }
            String password = loginData.get("password");
            
            System.out.println("Email: " + email + ", Password: " + (password != null ? "[PROVIDED]" : "[NULL]"));
            
            if (email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password required"));
            }
            
            User user = userService.findByEmail(email);
            System.out.println("Found user: " + (user != null ? user.getName() : "null"));
            if (user != null && userService.checkPassword(password, user.getPassword())) {
                String token = jwtUtil.generateToken(user.getEmail());
                System.out.println("Returning user name: " + user.getName());
                return ResponseEntity.ok(Map.of(
                    "token", token,
                    "role", user.getRole(),
                    "email", user.getEmail(),
                    "name", user.getName()
                ));
            }
            
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Server error: " + e.getMessage()));
        }
    }

    @GetMapping("/user")
    public ResponseEntity<?> getUserByEmail(@RequestParam String email) {
        try {
            User user = userService.findByEmail(email);
            if (user != null) {
                return ResponseEntity.ok(Map.of(
                    "id", user.getId(),
                    "email", user.getEmail(),
                    "name", user.getName(),
                    "role", user.getRole()
                ));
            }
            return ResponseEntity.status(404).body(Map.of("error", "User not found"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Server error: " + e.getMessage()));
        }
    }
}