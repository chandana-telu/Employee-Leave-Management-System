package com.example.ELMSBackend.service;

import com.example.ELMSBackend.dto.LoginRequestDTO;
import com.example.ELMSBackend.dto.LoginResponseDTO;
import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepo,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public LoginResponseDTO login(LoginRequestDTO request) {

    User user = userRepo.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));

    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
        throw new RuntimeException("Invalid password");
    }

    String token = jwtUtil.generateToken(user.getUsername());

    return new LoginResponseDTO(
            token,
            user.getUsername(),
            user.getRole()
    );
}

}

