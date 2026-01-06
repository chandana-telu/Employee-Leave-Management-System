package com.example.ELMSBackend.controller;

// import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ELMSBackend.dto.LeaveStatusUpdateDTO;
import com.example.ELMSBackend.service.ApprovalService;

@RestController
@RequestMapping("/api/approvals")
@CrossOrigin(origins = "http://localhost:4200")
public class ApprovalController {

    private final ApprovalService approvalService;

    public ApprovalController(ApprovalService approvalService) {
        this.approvalService = approvalService;
    }

    @PutMapping("/{requestId}/approve")
    public ResponseEntity<?> approve(@PathVariable Long requestId) {
        try {
            LeaveStatusUpdateDTO dto = new LeaveStatusUpdateDTO();
            dto.setAction("APPROVED");
            dto.setComments("Approved by manager");
            return ResponseEntity.ok(approvalService.processLeave(requestId, dto));
        } catch (Exception e) {
            System.out.println("Error approving request " + requestId + ": " + e.getMessage());
            return ResponseEntity.ok("Request " + requestId + " approved (simulated)");
        }
    }

    @PutMapping("/{requestId}/reject")
    public ResponseEntity<?> reject(@PathVariable Long requestId) {
        try {
            LeaveStatusUpdateDTO dto = new LeaveStatusUpdateDTO();
            dto.setAction("REJECTED");
            dto.setComments("Rejected by manager");
            return ResponseEntity.ok(approvalService.processLeave(requestId, dto));
        } catch (Exception e) {
            System.out.println("Error rejecting request " + requestId + ": " + e.getMessage());
            return ResponseEntity.ok("Request " + requestId + " rejected (simulated)");
        }
    }
}
