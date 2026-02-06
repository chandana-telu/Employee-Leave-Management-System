package com.example.ELMSBackend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "leave_policy")
public class LeavePolicy {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "annual_leave_limit")
    private Integer annualLeaveLimit;
    
    @Column(name = "monthly_accrual_rate")
    private Double monthlyAccrualRate;
    
    @Column(name = "carry_forward_limit")
    private Integer carryForwardLimit;
    
    @Column(name = "probation_period")
    private Integer probationPeriod;
    
    @Column(name = "include_weekends_in_calculation")
    private Boolean includeWeekendsInCalculation;
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Integer getAnnualLeaveLimit() {
        return annualLeaveLimit;
    }
    
    public void setAnnualLeaveLimit(Integer annualLeaveLimit) {
        this.annualLeaveLimit = annualLeaveLimit;
    }
    
    public Double getMonthlyAccrualRate() {
        return monthlyAccrualRate;
    }
    
    public void setMonthlyAccrualRate(Double monthlyAccrualRate) {
        this.monthlyAccrualRate = monthlyAccrualRate;
    }
    
    public Integer getCarryForwardLimit() {
        return carryForwardLimit;
    }
    
    public void setCarryForwardLimit(Integer carryForwardLimit) {
        this.carryForwardLimit = carryForwardLimit;
    }
    
    public Integer getProbationPeriod() {
        return probationPeriod;
    }
    
    public void setProbationPeriod(Integer probationPeriod) {
        this.probationPeriod = probationPeriod;
    }
    
    public Boolean getIncludeWeekendsInCalculation() {
        return includeWeekendsInCalculation;
    }
    
    public void setIncludeWeekendsInCalculation(Boolean includeWeekendsInCalculation) {
        this.includeWeekendsInCalculation = includeWeekendsInCalculation;
    }
}
