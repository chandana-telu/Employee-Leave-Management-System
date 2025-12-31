package com.example.ELMSBackend.entity;

import java.time.*;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "leave_requests")
@Data
public class LeaveRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long employeeId;
    private Long leaveTypeId;

    private LocalDate startDate;
    private LocalDate endDate;
    private int totalDays;

    private String reason;
    private String status;  //PENDING, APPROVED, REJECTED, CANCELLED

    private LocalDate appliedOn;    
    
}
