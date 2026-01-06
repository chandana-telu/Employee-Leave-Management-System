package com.example.ELMSBackend.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")
public class HealthController {
    
    @GetMapping("/health")
    public String health() {
        return "Server is running!";
    }
}