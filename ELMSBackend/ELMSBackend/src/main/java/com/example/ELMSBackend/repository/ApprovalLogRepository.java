package com.example.ELMSBackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ELMSBackend.entity.ApprovalLog;

public interface ApprovalLogRepository extends JpaRepository<ApprovalLog, Long> {
    
}
