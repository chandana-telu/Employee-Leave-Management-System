package com.example.ELMSBackend.dto;

import lombok.Data;

@Data
public class LeaveStatusUpdateDTO {
    private Long managerId;
    private String action;
    private String comments;    
}
