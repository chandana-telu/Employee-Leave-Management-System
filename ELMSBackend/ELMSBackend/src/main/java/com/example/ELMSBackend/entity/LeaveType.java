package com.example.ELMSBackend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "leave_types")
@Data
@NoArgsConstructor
public class LeaveType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private int maxDaysPerYear;
    
    // ✅ Constructor for seed data
    public LeaveType(String name, int maxDaysPerYear) {
        this.name = name;
        this.maxDaysPerYear = maxDaysPerYear;
    }
}
