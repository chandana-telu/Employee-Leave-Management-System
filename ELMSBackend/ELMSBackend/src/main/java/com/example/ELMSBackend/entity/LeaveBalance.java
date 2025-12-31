package com.example.ELMSBackend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "leave_balances")
@Data
public class LeaveBalance {

    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private Long id;

    private Long employeeId;
    private Long leaveTypeId;

    private int remainingDays;
    
}
