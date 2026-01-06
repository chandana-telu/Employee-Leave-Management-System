package com.example.ELMSBackend.repository;

import com.example.ELMSBackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    long countByRole(String role);
    List<User> findByManagerId(Long managerId);
    List<User> findByRole(String role);
    List<User> findByDepartment(String department);
}