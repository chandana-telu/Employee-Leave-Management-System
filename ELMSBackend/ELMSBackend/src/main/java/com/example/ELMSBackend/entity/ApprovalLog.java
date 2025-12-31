package com.example.ELMSBackend.entity;

import java.time.*;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name="approval_logs")
@Data
public class ApprovalLog {

    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    private Long leaveRequestId;
    private Long managerId;

    private String action;  // APPROVED or REJECTED
    private String comments;

    private LocalDateTime actionTime;
    
}
