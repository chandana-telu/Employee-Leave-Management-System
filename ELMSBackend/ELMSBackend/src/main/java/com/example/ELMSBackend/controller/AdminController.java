package com.example.ELMSBackend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.service.AdminService;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminController {
    
    private final AdminService adminService;
    
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }
    
    // Dashboard endpoints
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        try {
            return ResponseEntity.ok(adminService.getDashboardStats());
        } catch (Exception e) {
            System.err.println("Error in getDashboardStats: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/manager-requests")
    public ResponseEntity<List<Map<String, Object>>> getManagerRequests() {
        try {
            return ResponseEntity.ok(adminService.getManagerLeaveRequests());
        } catch (Exception e) {
            System.err.println("Error in getManagerRequests: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @PutMapping("/approve-request/{id}")
    public ResponseEntity<Void> approveRequest(@PathVariable Long id) {
        adminService.approveLeaveRequest(id);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/reject-request/{id}")
    public ResponseEntity<Void> rejectRequest(@PathVariable Long id) {
        adminService.rejectLeaveRequest(id);
        return ResponseEntity.ok().build();
    }
    
    // Employee management endpoints
    @GetMapping("/employees")
    public ResponseEntity<List<Map<String, Object>>> getAllEmployees() {
        try {
            return ResponseEntity.ok(adminService.getAllEmployees());
        } catch (Exception e) {
            System.err.println("Error in getAllEmployees: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/managers")
    public ResponseEntity<List<Map<String, Object>>> getAllManagers() {
        try {
            return ResponseEntity.ok(adminService.getAllManagers());
        } catch (Exception e) {
            System.err.println("Error in getAllManagers: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @PostMapping("/employees")
    public ResponseEntity<?> createEmployee(@RequestBody Map<String, Object> employeeData) {
        try {
            System.out.println("Received employee data: " + employeeData);
            User user = adminService.createEmployee(employeeData);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            System.err.println("Error creating employee: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/employees/{id}")
    public ResponseEntity<User> updateEmployee(@PathVariable Long id, @RequestBody Map<String, Object> employeeData) {
        return ResponseEntity.ok(adminService.updateEmployee(id, employeeData));
    }
    
    @PutMapping("/employees/{id}/status")
    public ResponseEntity<Void> updateEmployeeStatus(@PathVariable Long id, @RequestBody Map<String, String> statusData) {
        adminService.updateEmployeeStatus(id, statusData.get("status"));
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/employees/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        adminService.deleteEmployee(id);
        return ResponseEntity.ok().build();
    }
    
    // Leave policy endpoints
    @GetMapping("/leave-policy")
    public ResponseEntity<Map<String, Object>> getLeavePolicy() {
        try {
            return ResponseEntity.ok(adminService.getLeavePolicy());
        } catch (Exception e) {
            System.err.println("Error in getLeavePolicy: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @PutMapping("/leave-policy")
    public ResponseEntity<Void> updateLeavePolicy(@RequestBody Map<String, Object> policyData) {
        try {
            adminService.updateLeavePolicy(policyData);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            System.err.println("Error in updateLeavePolicy: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    // Reports endpoints
    @GetMapping("/reports/summary")
    public ResponseEntity<Map<String, Object>> getReportsSummary() {
        try {
            return ResponseEntity.ok(adminService.getReportsSummary());
        } catch (Exception e) {
            System.err.println("Error in getReportsSummary: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/reports/monthly-trends")
    public ResponseEntity<List<Map<String, Object>>> getMonthlyTrends() {
        try {
            return ResponseEntity.ok(adminService.getMonthlyTrends());
        } catch (Exception e) {
            System.err.println("Error in getMonthlyTrends: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/reports/department-usage")
    public ResponseEntity<List<Map<String, Object>>> getDepartmentUsage() {
        try {
            return ResponseEntity.ok(adminService.getDepartmentUsage());
        } catch (Exception e) {
            System.err.println("Error in getDepartmentUsage: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/reports/export/excel")
    public ResponseEntity<byte[]> exportToExcel() {
        byte[] excelData = adminService.exportReportsToExcel();
        return ResponseEntity.ok()
                .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .header("Content-Disposition", "attachment; filename=leave-reports.xlsx")
                .body(excelData);
    }
    
    @GetMapping("/reports/export/pdf")
    public ResponseEntity<byte[]> exportToPDF() {
        byte[] pdfData = adminService.exportReportsToPDF();
        return ResponseEntity.ok()
                .header("Content-Type", "application/pdf")
                .header("Content-Disposition", "attachment; filename=leave-reports.pdf")
                .body(pdfData);
    }
}