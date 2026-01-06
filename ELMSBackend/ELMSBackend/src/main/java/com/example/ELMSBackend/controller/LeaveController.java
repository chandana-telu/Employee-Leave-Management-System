package com.example.ELMSBackend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ELMSBackend.dto.LeaveApplyDTO;
import com.example.ELMSBackend.service.LeaveService;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "http://localhost:4200")
public class LeaveController {
    
    @Autowired
    private LeaveService leaveService;

    @PostMapping("/apply")
    public ResponseEntity<?> apply(@RequestBody LeaveApplyDTO dto){
        return ResponseEntity.ok(leaveService.applyLeave(dto));
    }

    @GetMapping("/employee/{id}")
    public ResponseEntity<?> history(@PathVariable Long id){
        return ResponseEntity.ok(leaveService.getEmployeeLeaves(id));
    }

    @GetMapping("/approved")
    public ResponseEntity<?> getApprovedLeaves(){
        return ResponseEntity.ok(leaveService.getApprovedLeaves());
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingLeaves(){
        return ResponseEntity.ok(leaveService.getPendingLeaves());
    }

    @GetMapping("/balance/{employeeId}")
    public ResponseEntity<?> getLeaveBalance(@PathVariable Long employeeId){
        return ResponseEntity.ok(leaveService.getLeaveBalance(employeeId));
    }

    @PutMapping("/cancel/{id}")
    public ResponseEntity<?> cancel(@PathVariable Long id){
        leaveService.cancelLeave(id);
        return ResponseEntity.ok("Leave Cancelled");
    }

}
