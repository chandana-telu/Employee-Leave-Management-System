package com.example.ELMSBackend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "leave_types", uniqueConstraints = @UniqueConstraint(columnNames = "name"))
@Data
@NoArgsConstructor
public class LeaveType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private int maxDaysPerYear;
    private boolean isPaid;
    private boolean carryForward;
    private boolean requiresDocument;
    
    public LeaveType(String name, int maxDaysPerYear, boolean isPaid, boolean carryForward, boolean requiresDocument) {
        this.name = name;
        this.maxDaysPerYear = maxDaysPerYear;
        this.isPaid = isPaid;
        this.carryForward = carryForward;
        this.requiresDocument = requiresDocument;
    }
}
