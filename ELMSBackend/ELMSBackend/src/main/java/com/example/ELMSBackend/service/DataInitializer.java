package com.example.ELMSBackend.service;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import com.example.ELMSBackend.entity.LeaveType;
import java.util.Arrays;
import java.util.List;

@Service
public class DataInitializer {
    private final LeaveTypeService leaveTypeService;

    public DataInitializer(LeaveTypeService leaveTypeService) {
        this.leaveTypeService = leaveTypeService;
    }

    @PostConstruct
    public void initLeaveTypes() {
        List<LeaveType> defaultTypes = Arrays.asList(
            new LeaveType("Casual Leave", 12),
            new LeaveType("Sick Leave", 10),
            new LeaveType("Earned Leave", 20),
            new LeaveType("Maternity Leave", 90),
            new LeaveType("Paternity Leave", 15),
            new LeaveType("Privilege Leave", 5),
            new LeaveType("Compensatory Off", 999),
            new LeaveType("Marriage Leave", 3),
            new LeaveType("Bereavement Leave", 5),
            new LeaveType("Unpaid Leave", 999)
        );

        defaultTypes.forEach(type -> {
            try {
                leaveTypeService.saveLeaveType(type);
                System.out.println("✅ Seeded: " + type.getName());
            } catch (Exception e) {
                System.out.println("⚠️ Skip: " + type.getName() + " (already exists)");
            }
        });
    }
}

