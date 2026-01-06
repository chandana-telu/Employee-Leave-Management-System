package com.example.ELMSBackend.service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.entity.Employee;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.repository.EmployeeRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.UserRepository;

@Service
public class AdminService {
    
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PasswordEncoder passwordEncoder;
    
    public AdminService(UserRepository userRepository, EmployeeRepository employeeRepository,
                       LeaveRequestRepository leaveRequestRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.passwordEncoder = passwordEncoder;
    }
    
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Total employees count
        long totalEmployees = userRepository.count();
        stats.put("totalEmployees", totalEmployees);
        
        // Leaves this month
        LocalDate startOfMonth = LocalDate.now().withDayOfMonth(1);
        LocalDate endOfMonth = LocalDate.now().withDayOfMonth(LocalDate.now().lengthOfMonth());
        List<LeaveRequest> thisMonthLeaves = leaveRequestRepository.findByStartDateBetween(startOfMonth, endOfMonth);
        stats.put("leavesThisMonth", thisMonthLeaves.size());
        
        // Pending requests
        List<LeaveRequest> pendingRequests = leaveRequestRepository.findByStatus("PENDING");
        stats.put("pendingRequests", pendingRequests.size());
        
        // On leave today
        LocalDate today = LocalDate.now();
        List<LeaveRequest> onLeaveToday = leaveRequestRepository.findByStartDateLessThanEqualAndEndDateGreaterThanEqualAndStatus(today, today, "APPROVED");
        stats.put("onLeaveToday", onLeaveToday.size());
        
        return stats;
    }
    
    public List<Map<String, Object>> getManagerLeaveRequests() {
        List<User> managers = userRepository.findByRole("MANAGER");
        List<Map<String, Object>> managerRequests = new ArrayList<>();
        
        for (User manager : managers) {
            List<LeaveRequest> requests = leaveRequestRepository.findByEmployeeId(manager.getId());
            for (LeaveRequest request : requests) {
                Map<String, Object> requestData = new HashMap<>();
                requestData.put("id", request.getId());
                requestData.put("managerName", manager.getName());
                requestData.put("department", manager.getDepartment());
                requestData.put("leaveType", getLeaveTypeName(request.getLeaveTypeId()));
                requestData.put("startDate", request.getStartDate());
                requestData.put("endDate", request.getEndDate());
                requestData.put("totalDays", request.getTotalDays());
                requestData.put("status", request.getStatus());
                managerRequests.add(requestData);
            }
        }
        
        return managerRequests;
    }
    
    public void approveLeaveRequest(Long requestId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId).orElse(null);
        if (request != null) {
            request.setStatus("APPROVED");
            leaveRequestRepository.save(request);
        }
    }
    
    public void rejectLeaveRequest(Long requestId) {
        LeaveRequest request = leaveRequestRepository.findById(requestId).orElse(null);
        if (request != null) {
            request.setStatus("REJECTED");
            leaveRequestRepository.save(request);
        }
    }
    
    public List<Map<String, Object>> getAllEmployees() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> employees = new ArrayList<>();
        
        for (User user : users) {
            Map<String, Object> employeeData = new HashMap<>();
            employeeData.put("id", user.getId());
            employeeData.put("name", user.getName());
            employeeData.put("email", user.getEmail());
            employeeData.put("role", user.getRole());
            employeeData.put("department", user.getDepartment());
            employeeData.put("managerId", user.getManagerId());
            employeeData.put("managerName", getManagerName(user.getManagerId()));
            employeeData.put("status", user.getStatus());
            employees.add(employeeData);
        }
        
        return employees;
    }
    
    public List<Map<String, Object>> getAllManagers() {
        List<User> managers = userRepository.findByRole("MANAGER");
        List<Map<String, Object>> managerList = new ArrayList<>();
        
        for (User manager : managers) {
            Map<String, Object> managerData = new HashMap<>();
            managerData.put("id", manager.getId());
            managerData.put("name", manager.getName());
            managerData.put("email", manager.getEmail());
            managerData.put("department", manager.getDepartment());
            managerList.add(managerData);
        }
        
        return managerList;
    }
    
    public User createEmployee(Map<String, Object> employeeData) {
        User user = new User();
        user.setName((String) employeeData.get("name"));
        user.setEmail((String) employeeData.get("email"));
        user.setPassword(passwordEncoder.encode((String) employeeData.get("password")));
        user.setRole((String) employeeData.get("role"));
        user.setDepartment((String) employeeData.get("department"));
        user.setStatus("ACTIVE");
        
        if (employeeData.get("managerId") != null) {
            user.setManagerId(Long.valueOf(employeeData.get("managerId").toString()));
        }
        
        user = userRepository.save(user);
        
        // Create corresponding employee record
        Employee employee = new Employee();
        employee.setName(user.getName());
        employee.setEmail(user.getEmail());
        employee.setDepartment(user.getDepartment());
        employee.setPosition(user.getRole());
        employee.setUser(user);
        employeeRepository.save(employee);
        
        return user;
    }
    
    public User updateEmployee(Long id, Map<String, Object> employeeData) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            user.setName((String) employeeData.get("name"));
            user.setEmail((String) employeeData.get("email"));
            user.setRole((String) employeeData.get("role"));
            user.setDepartment((String) employeeData.get("department"));
            
            if (employeeData.get("managerId") != null) {
                user.setManagerId(Long.valueOf(employeeData.get("managerId").toString()));
            }
            
            user = userRepository.save(user);
            
            // Update corresponding employee record
            Employee employee = employeeRepository.findByUserId(id);
            if (employee != null) {
                employee.setName(user.getName());
                employee.setEmail(user.getEmail());
                employee.setDepartment(user.getDepartment());
                employee.setPosition(user.getRole());
                employeeRepository.save(employee);
            }
        }
        return user;
    }
    
    public void updateEmployeeStatus(Long id, String status) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            user.setStatus(status);
            userRepository.save(user);
        }
    }
    
    public void deleteEmployee(Long id) {
        // Delete employee record first
        Employee employee = employeeRepository.findByUserId(id);
        if (employee != null) {
            employeeRepository.delete(employee);
        }
        
        // Delete user record
        userRepository.deleteById(id);
    }
    
    public Map<String, Object> getLeavePolicy() {
        Map<String, Object> policy = new HashMap<>();
        policy.put("annualLeaveLimit", 20);
        policy.put("monthlyAccrualRate", 1.67);
        policy.put("carryForwardLimit", 5);
        policy.put("probationPeriod", 6);
        policy.put("includeWeekendsInCalculation", false);
        return policy;
    }
    
    public void updateLeavePolicy(Map<String, Object> policyData) {
        // In a real application, this would update a policy configuration table
        System.out.println("Leave policy updated: " + policyData);
    }
    
    public Map<String, Object> getReportsSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        List<LeaveRequest> allRequests = leaveRequestRepository.findAll();
        summary.put("totalRequests", allRequests.size());
        
        long approvedCount = allRequests.stream().filter(r -> "APPROVED".equals(r.getStatus())).count();
        summary.put("approvedCount", approvedCount);
        
        long rejectedCount = allRequests.stream().filter(r -> "REJECTED".equals(r.getStatus())).count();
        summary.put("rejectedCount", rejectedCount);
        
        long pendingCount = allRequests.stream().filter(r -> "PENDING".equals(r.getStatus())).count();
        summary.put("pendingCount", pendingCount);
        
        return summary;
    }
    
    public List<Map<String, Object>> getMonthlyTrends() {
        List<Map<String, Object>> trends = new ArrayList<>();
        
        for (int month = 1; month <= 12; month++) {
            LocalDate startOfMonth = LocalDate.of(2025, month, 1);
            LocalDate endOfMonth = startOfMonth.withDayOfMonth(startOfMonth.lengthOfMonth());
            
            List<LeaveRequest> monthlyRequests = leaveRequestRepository.findByStartDateBetween(startOfMonth, endOfMonth);
            
            Map<String, Object> trend = new HashMap<>();
            trend.put("month", startOfMonth.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH));
            trend.put("totalLeaves", monthlyRequests.size());
            trend.put("approved", monthlyRequests.stream().filter(r -> "APPROVED".equals(r.getStatus())).count());
            trend.put("rejected", monthlyRequests.stream().filter(r -> "REJECTED".equals(r.getStatus())).count());
            trend.put("pending", monthlyRequests.stream().filter(r -> "PENDING".equals(r.getStatus())).count());
            
            long approvedCount = (Long) trend.get("approved");
            int approvalRate = monthlyRequests.size() > 0 ? (int) ((approvedCount * 100) / monthlyRequests.size()) : 0;
            trend.put("approvalRate", approvalRate);
            
            trends.add(trend);
        }
        
        return trends;
    }
    
    public List<Map<String, Object>> getDepartmentUsage() {
        List<String> departments = List.of("IT", "Engineering", "Marketing", "HR", "Finance", "Operations");
        List<Map<String, Object>> usage = new ArrayList<>();
        
        for (String dept : departments) {
            List<User> deptEmployees = userRepository.findByDepartment(dept);
            List<LeaveRequest> deptLeaves = new ArrayList<>();
            
            for (User emp : deptEmployees) {
                deptLeaves.addAll(leaveRequestRepository.findByEmployeeId(emp.getId()));
            }
            
            Map<String, Object> deptUsage = new HashMap<>();
            deptUsage.put("department", dept);
            deptUsage.put("employeeCount", deptEmployees.size());
            deptUsage.put("totalLeaves", deptLeaves.size());
            deptUsage.put("avgDaysPerEmployee", deptEmployees.size() > 0 ? deptLeaves.size() / deptEmployees.size() : 0);
            deptUsage.put("mostUsedType", "Annual Leave"); // Simplified
            deptUsage.put("utilizationRate", Math.min(85, 20 + (int)(Math.random() * 65))); // Mock data
            
            usage.add(deptUsage);
        }
        
        return usage;
    }
    
    public byte[] exportReportsToExcel() {
        // Mock implementation - in real app, use Apache POI to generate Excel
        return "Excel report data".getBytes();
    }
    
    public byte[] exportReportsToPDF() {
        // Mock implementation - in real app, use iText or similar to generate PDF
        return "PDF report data".getBytes();
    }
    
    private String getManagerName(Long managerId) {
        if (managerId == null) return null;
        User manager = userRepository.findById(managerId).orElse(null);
        return manager != null ? manager.getName() : null;
    }
    
    private String getLeaveTypeName(Long leaveTypeId) {
        // Simplified mapping - in real app, query leave types table
        Map<Long, String> leaveTypes = Map.of(
            1L, "Annual Leave",
            2L, "Sick Leave", 
            3L, "Casual Leave",
            4L, "Maternity Leave",
            5L, "Paternity Leave",
            6L, "Unpaid Leave"
        );
        return leaveTypes.getOrDefault(leaveTypeId, "Unknown");
    }
}