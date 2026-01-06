package com.example.ELMSBackend.dto;

import java.time.*;

import lombok.Data;

@Data
public class LeaveApplyDTO {
    private Long employeeId;
    private Long leaveTypeId;
    private LocalDate startDate;
    private LocalDate endDate;
    private int totalDays;
    private String reason;
}
