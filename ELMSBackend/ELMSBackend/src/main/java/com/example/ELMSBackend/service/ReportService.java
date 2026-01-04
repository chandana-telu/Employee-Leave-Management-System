package com.example.ELMSBackend.service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.dto.LeaveReportDTO;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.LeaveTypeRepository;

@Service
public class ReportService {

    @Autowired
    private LeaveRequestRepository leaveRepo;

    @Autowired
    private LeaveTypeRepository typeRepo;

    public List<LeaveReportDTO> getMonthlyReport(int month) {
        List<Object[]> results = leaveRepo.getMonthlyReport(month);
        
        return results.stream()
                .map(row -> new LeaveReportDTO((String) row[1], (Long) row[2]))  // name, count
                .collect(Collectors.toList());
    }

    public List<LeaveReportDTO> getEmployeeReport(Long employeeId) {
        List<LeaveRequest> requests = leaveRepo.findByEmployeeId(employeeId);
        
        return requests.stream()
                .collect(Collectors.groupingBy(
                    LeaveRequest::getLeaveTypeId,
                    Collectors.summingInt(LeaveRequest::getTotalDays)
                ))
                .entrySet().stream()
                .map(entry -> {
                    String typeName = typeRepo.findById(entry.getKey())
                            .map(LeaveType::getName)
                            .orElse("Unknown");
                    return new LeaveReportDTO(typeName, entry.getValue());
                })
                .collect(Collectors.toList());
    }

    public Map<String, Object> getSummaryReport() {
        List<LeaveRequest> allRequests = leaveRepo.findAll();
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRequests", allRequests.size());
        summary.put("pendingRequests", allRequests.stream().filter(r -> "PENDING".equals(r.getStatus())).count());
        summary.put("approvedRequests", allRequests.stream().filter(r -> "APPROVED".equals(r.getStatus())).count());
        summary.put("rejectedRequests", allRequests.stream().filter(r -> "REJECTED".equals(r.getStatus())).count());
        
        return summary;
    }
}
