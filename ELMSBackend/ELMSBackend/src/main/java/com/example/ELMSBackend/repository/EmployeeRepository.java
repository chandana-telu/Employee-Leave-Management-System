package com.example.ELMSBackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ELMSBackend.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Employee findByUserId(Long userId);
}