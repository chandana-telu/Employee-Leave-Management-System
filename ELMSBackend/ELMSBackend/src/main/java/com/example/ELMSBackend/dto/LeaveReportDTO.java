package com.example.ELMSBackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LeaveReportDTO {
    private String leaveType;
    private long count;
}
