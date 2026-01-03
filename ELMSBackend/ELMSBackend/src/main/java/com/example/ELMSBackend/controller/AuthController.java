package com.example.ELMSBackend.controller;

import com.example.ELMSBackend.dto.LoginRequestDTO;
import com.example.ELMSBackend.dto.LoginResponseDTO;
import com.example.ELMSBackend.service.AuthService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@RequestBody LoginRequestDTO request) {
        return authService.login(request);
    }
}

