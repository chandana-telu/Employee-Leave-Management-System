package com.example.ELMSBackend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "leave_balance")
@Data
public class LeaveBalance {

    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private Long id;

    private Long employeeId;
    private Long leaveTypeId;

    private int totalDays;
    private int remainingDays;
    
}
