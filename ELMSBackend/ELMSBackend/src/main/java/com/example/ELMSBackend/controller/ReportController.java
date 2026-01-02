package com.example.ELMSBackend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

import com.example.ELMSBackend.service.ReportService;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:4200")
public class ReportController {

    private final ReportService reportService;
    
    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/monthly/{month}")
    public ResponseEntity<?> monthly(@PathVariable @Min(1) @Max(12) int month){
        return ResponseEntity.ok(reportService.getMonthlyReport(month));
    }
    
}
