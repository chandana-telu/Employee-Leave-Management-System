package com.example.ELMSBackend.service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ELMSBackend.entity.Employee;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.entity.LeavePolicy;
import com.example.ELMSBackend.entity.LeaveBalance;
import com.example.ELMSBackend.repository.EmployeeRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeavePolicyRepository;
import com.example.ELMSBackend.repository.LeaveBalanceRepository;

@Service
public class AdminService {
    
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PasswordEncoder passwordEncoder;
    private final LeaveAutoRejectService autoRejectService;
    private final LeavePolicyRepository leavePolicyRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    
    public AdminService(UserRepository userRepository, EmployeeRepository employeeRepository,
                       LeaveRequestRepository leaveRequestRepository, PasswordEncoder passwordEncoder,
                       LeaveAutoRejectService autoRejectService, LeavePolicyRepository leavePolicyRepository,
                       LeaveBalanceRepository leaveBalanceRepository) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.passwordEncoder = passwordEncoder;
        this.autoRejectService = autoRejectService;
        this.leavePolicyRepository = leavePolicyRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
    }
    
    public Map<String, Object> getDashboardStats() {
        try {
            autoRejectService.autoRejectExpiredLeaves();
            
            Map<String, Object> stats = new HashMap<>();
            
            // Total employees count (all users)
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
            
            System.out.println("Admin Dashboard Stats: " + stats);
            return stats;
        } catch (Exception e) {
            System.err.println("Error in AdminService.getDashboardStats: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    public List<Map<String, Object>> getManagerLeaveRequests() {
        try {
            autoRejectService.autoRejectExpiredLeaves();
            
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
                    requestData.put("reason", request.getReason());
                    managerRequests.add(requestData);
                }
            }
            
            System.out.println("Found " + managerRequests.size() + " manager leave requests from " + managers.size() + " managers");
            return managerRequests;
        } catch (Exception e) {
            System.err.println("Error in AdminService.getManagerLeaveRequests: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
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
        try {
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
            
            System.out.println("Found " + employees.size() + " employees");
            return employees;
        } catch (Exception e) {
            System.err.println("Error in AdminService.getAllEmployees: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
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
        try {
            System.out.println("Creating employee with data: " + employeeData);
            
            String password = (String) employeeData.get("password");
            if (password == null || password.trim().isEmpty()) {
                throw new IllegalArgumentException("Password is required");
            }
            
            String email = (String) employeeData.get("email");
            if (email == null || email.trim().isEmpty()) {
                throw new IllegalArgumentException("Email is required");
            }
            
            // Check if email already exists
            Optional<User> existingUser = userRepository.findByEmail(email);
            if (existingUser.isPresent()) {
                throw new IllegalArgumentException("Email already exists");
            }
            
            User user = new User();
            user.setName((String) employeeData.get("name"));
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole((String) employeeData.get("role"));
            user.setDepartment((String) employeeData.get("department"));
            user.setStatus("ACTIVE");
            
            // Handle managerId - only set if not null and not empty
            Object managerIdObj = employeeData.get("managerId");
            if (managerIdObj != null && !managerIdObj.toString().trim().isEmpty() && !"null".equals(managerIdObj.toString())) {
                try {
                    user.setManagerId(Long.valueOf(managerIdObj.toString()));
                } catch (NumberFormatException e) {
                    System.out.println("Invalid managerId format, setting to null");
                    user.setManagerId(null);
                }
            }
            
            user = userRepository.save(user);
            System.out.println("User saved with ID: " + user.getId());
            
            // Create corresponding employee record
            Employee employee = new Employee();
            employee.setName(user.getName());
            employee.setEmail(user.getEmail());
            employee.setDepartment(user.getDepartment());
            employee.setPosition(user.getRole());
            employee.setUser(user);
            employeeRepository.save(employee);
            System.out.println("Employee record created");
            
            return user;
        } catch (Exception e) {
            System.err.println("Error in createEmployee: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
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
        List<LeavePolicy> allPolicies = leavePolicyRepository.findAll();
        System.out.println("GET: Found " + allPolicies.size() + " policies");
        
        LeavePolicy policy = allPolicies.stream().findFirst().orElse(null);
        
        if (policy == null) {
            policy = new LeavePolicy();
            policy.setAnnualLeaveLimit(20);
            policy.setMonthlyAccrualRate(1.67);
            policy.setCarryForwardLimit(5);
            policy.setProbationPeriod(6);
            policy.setIncludeWeekendsInCalculation(false);
            policy = leavePolicyRepository.save(policy);
        }
        
        System.out.println("GET: Returning policy ID " + policy.getId() + " - Annual: " + policy.getAnnualLeaveLimit() + ", Monthly: " + policy.getMonthlyAccrualRate());
        
        Map<String, Object> policyMap = new HashMap<>();
        policyMap.put("annualLeaveLimit", policy.getAnnualLeaveLimit());
        policyMap.put("monthlyAccrualRate", policy.getMonthlyAccrualRate());
        policyMap.put("carryForwardLimit", policy.getCarryForwardLimit());
        policyMap.put("probationPeriod", policy.getProbationPeriod());
        policyMap.put("includeWeekendsInCalculation", policy.getIncludeWeekendsInCalculation());
        return policyMap;
    }
    
    @Transactional
    public void updateLeavePolicy(Map<String, Object> policyData) {
        try {
            System.out.println("Updating leave policy with data: " + policyData);
            
            List<LeavePolicy> allPolicies = leavePolicyRepository.findAll();
            System.out.println("Found " + allPolicies.size() + " existing policies");
            
            LeavePolicy policy;
            if (allPolicies.isEmpty()) {
                policy = new LeavePolicy();
                System.out.println("Creating new policy");
            } else {
                policy = allPolicies.get(0);
                System.out.println("Updating existing policy with ID: " + policy.getId());
            }
            
            policy.setAnnualLeaveLimit(((Number) policyData.get("annualLeaveLimit")).intValue());
            policy.setMonthlyAccrualRate(((Number) policyData.get("monthlyAccrualRate")).doubleValue());
            policy.setCarryForwardLimit(((Number) policyData.get("carryForwardLimit")).intValue());
            policy.setProbationPeriod(((Number) policyData.get("probationPeriod")).intValue());
            policy.setIncludeWeekendsInCalculation((Boolean) policyData.get("includeWeekendsInCalculation"));
            
            policy = leavePolicyRepository.saveAndFlush(policy);
            System.out.println("Leave policy saved successfully with ID: " + policy.getId());
            System.out.println("Saved values - Annual: " + policy.getAnnualLeaveLimit() + ", Monthly: " + policy.getMonthlyAccrualRate());
        } catch (Exception e) {
            System.err.println("Error updating leave policy: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to update leave policy: " + e.getMessage());
        }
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
        
        System.out.println("Reports Summary: " + summary);
        return summary;
    }
    
    public List<Map<String, Object>> getMonthlyTrends() {
        List<Map<String, Object>> trends = new ArrayList<>();
        int currentYear = LocalDate.now().getYear();
        
        for (int month = 1; month <= 12; month++) {
            LocalDate startOfMonth = LocalDate.of(currentYear, month, 1);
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
        
        System.out.println("Monthly trends for year " + currentYear + ": " + trends.size() + " months");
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
            
            // Calculate total days taken
            int totalDays = deptLeaves.stream().mapToInt(LeaveRequest::getTotalDays).sum();
            
            Map<String, Object> deptUsage = new HashMap<>();
            deptUsage.put("department", dept);
            deptUsage.put("employeeCount", deptEmployees.size());
            deptUsage.put("totalLeaves", deptLeaves.size());
            deptUsage.put("avgDaysPerEmployee", deptEmployees.size() > 0 ? totalDays / deptEmployees.size() : 0);
            
            // Find most used leave type
            String mostUsedType = "Annual Leave"; // Default
            if (!deptLeaves.isEmpty()) {
                Map<Long, Long> typeCount = deptLeaves.stream()
                    .collect(Collectors.groupingBy(LeaveRequest::getLeaveTypeId, Collectors.counting()));
                Long mostUsedTypeId = typeCount.entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .map(Map.Entry::getKey)
                    .orElse(1L);
                mostUsedType = getLeaveTypeName(mostUsedTypeId);
            }
            deptUsage.put("mostUsedType", mostUsedType);
            
            // Calculate utilization rate (percentage of annual leave used)
            int utilizationRate = deptEmployees.size() > 0 ? Math.min(100, (totalDays * 100) / (deptEmployees.size() * 20)) : 0;
            deptUsage.put("utilizationRate", utilizationRate);
            
            usage.add(deptUsage);
        }
        
        System.out.println("Department usage calculated for " + departments.size() + " departments");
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