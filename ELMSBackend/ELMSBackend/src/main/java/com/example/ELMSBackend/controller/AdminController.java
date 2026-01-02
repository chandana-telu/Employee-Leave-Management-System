package com.example.ELMSBackend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.ELMSBackend.service.ReportService;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminController {
    
    private final ReportService reportService;
    
    public AdminController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/reports/monthly/{month}")
    public ResponseEntity<?> getMonthlyReport(@PathVariable int month) {
        return ResponseEntity.ok(reportService.getMonthlyReport(month));
    }

    @GetMapping("/reports/employee/{employeeId}")
    public ResponseEntity<?> getEmployeeReport(@PathVariable Long employeeId) {
        return ResponseEntity.ok(reportService.getEmployeeReport(employeeId));
    }

    @GetMapping("/reports/summary")
    public ResponseEntity<?> getSummaryReport() {
        return ResponseEntity.ok(reportService.getSummaryReport());
    }
}