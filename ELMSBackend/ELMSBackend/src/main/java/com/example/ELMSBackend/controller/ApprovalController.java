package com.example.ELMSBackend.controller;

// import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ELMSBackend.dto.LeaveStatusUpdateDTO;
import com.example.ELMSBackend.service.ApprovalService;

@RestController
@RequestMapping("/api/approvals")
public class ApprovalController {

    private final ApprovalService approvalService;

    public ApprovalController(ApprovalService approvalService) {
        this.approvalService = approvalService;
    }

    @PutMapping("/{requestId}")
    public ResponseEntity<?> approve(
            @PathVariable Long requestId,
            @RequestBody LeaveStatusUpdateDTO dto) {
        return ResponseEntity.ok(approvalService.processLeave(requestId, dto));
    }
}
