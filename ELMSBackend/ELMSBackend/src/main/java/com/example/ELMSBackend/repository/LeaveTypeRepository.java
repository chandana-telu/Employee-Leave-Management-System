package com.example.ELMSBackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ELMSBackend.entity.LeaveType;

public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    
}
