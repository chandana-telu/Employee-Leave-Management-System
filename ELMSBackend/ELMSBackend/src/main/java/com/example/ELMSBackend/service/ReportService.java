package com.example.ELMSBackend.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.dto.LeaveReportDTO;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.LeaveTypeRepository;

@Service
public class ReportService {

    @Autowired
    private LeaveRequestRepository leaveRepo;

    @Autowired
    private LeaveTypeRepository typeRepo;

    private List<LeaveReportDTO> monthlyReport(int month){
        Map<Long, String> typeMap = typeRepo.findAll()
                                    .stream()
                                    .collect(Collectors.toMap(
                                        LeaveType::getId,
                                        LeaveType::getName));

        return leaveRepo.getMonthlyReport(month)
                                        .stream()
                                        .map(obj ->
                                            new LeaveReportDTO(typeMap.get((Long) obj[0]), (Long) obj[1])
                                        ).toList();
    }
    
}
