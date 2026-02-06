package com.example.ELMSBackend.service;

import java.util.Arrays;
import java.util.List;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.ELMSBackend.entity.Employee;
import com.example.ELMSBackend.entity.LeaveBalance;
import com.example.ELMSBackend.entity.LeaveRequest;
import com.example.ELMSBackend.entity.LeaveType;
import com.example.ELMSBackend.entity.Role;
import com.example.ELMSBackend.entity.User;
import com.example.ELMSBackend.entity.LeavePolicy;
import com.example.ELMSBackend.repository.EmployeeRepository;
import com.example.ELMSBackend.repository.LeaveBalanceRepository;
import com.example.ELMSBackend.repository.LeaveRequestRepository;
import com.example.ELMSBackend.repository.RoleRepository;
import com.example.ELMSBackend.repository.UserRepository;
import com.example.ELMSBackend.repository.LeavePolicyRepository;

import jakarta.annotation.PostConstruct;

@Service
public class DataInitializer {
    private final LeaveTypeService leaveTypeService;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private LeaveRequestRepository leaveRequestRepository;
    
    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private LeavePolicyRepository leavePolicyRepository;

    public DataInitializer(LeaveTypeService leaveTypeService) {
        this.leaveTypeService = leaveTypeService;
    }

    @PostConstruct
    public void initData() {
        initRoles();
        initLeaveTypes();
        initLeavePolicy();
        initUsers();
        initLeaveBalances();
        initSampleLeaveRequests();
    }
    
    private void initRoles() {
        if (roleRepository.count() == 0) {
            Role adminRole = new Role();
            adminRole.setName("ADMIN");
            roleRepository.save(adminRole);
            
            Role managerRole = new Role();
            managerRole.setName("MANAGER");
            roleRepository.save(managerRole);
            
            Role employeeRole = new Role();
            employeeRole.setName("EMPLOYEE");
            roleRepository.save(employeeRole);
            
            System.out.println("✅ Roles initialized");
        }
    }

    private void initLeaveTypes() {
        // Clean up any existing duplicates first
        long existingCount = leaveTypeService.getAllLeaveTypes().size();
        if (existingCount > 6) {
            System.out.println("⚠️ Found " + existingCount + " leave types (duplicates detected). Cleaning up...");
            leaveTypeService.deleteAllLeaveTypes();
        }
        
        // Update existing leave types with correct values
        List<LeaveType> existingTypes = leaveTypeService.getAllLeaveTypes();
        for (LeaveType type : existingTypes) {
            boolean updated = false;
            if ("Sick Leave".equals(type.getName()) && type.isRequiresDocument()) {
                type.setRequiresDocument(false);
                updated = true;
            }
            if ("Maternity Leave".equals(type.getName()) && type.getMaxDaysPerYear() != 182) {
                type.setMaxDaysPerYear(182);
                updated = true;
            }
            if ("Paternity Leave".equals(type.getName()) && type.isRequiresDocument()) {
                type.setRequiresDocument(false);
                updated = true;
            }
            if (updated) {
                leaveTypeService.saveLeaveType(type);
                System.out.println("✅ Updated leave type: " + type.getName());
            }
        }
        
        // Create default leave types only if none exist
        if (leaveTypeService.getAllLeaveTypes().isEmpty()) {
            List<LeaveType> defaultTypes = Arrays.asList(
                new LeaveType("Annual Leave", 20, true, true, false),
                new LeaveType("Sick Leave", 10, true, false, false),
                new LeaveType("Casual Leave", 12, true, false, false),
                new LeaveType("Maternity Leave", 182, true, false, true),
                new LeaveType("Paternity Leave", 15, true, false, false),
                new LeaveType("Unpaid Leave", 30, false, false, false)
            );

            defaultTypes.forEach(type -> {
                leaveTypeService.saveLeaveType(type);
                System.out.println("✅ Created leave type: " + type.getName());
            });
        }
        
        System.out.println("ℹ️ Total leave types in database: " + leaveTypeService.getAllLeaveTypes().size());
    }
    
    private void initLeavePolicy() {
        if (leavePolicyRepository.count() == 0) {
            LeavePolicy policy = new LeavePolicy();
            policy.setAnnualLeaveLimit(20);
            policy.setMonthlyAccrualRate(1.67);
            policy.setCarryForwardLimit(5);
            policy.setProbationPeriod(6);
            policy.setIncludeWeekendsInCalculation(false);
            leavePolicyRepository.save(policy);
            System.out.println("✅ Leave policy initialized");
        }
    }
    
    private void initUsers() {
        if (userRepository.count() == 0) {
            Role adminRole = roleRepository.findByName("ADMIN");
            Role managerRole = roleRepository.findByName("MANAGER");
            Role employeeRole = roleRepository.findByName("EMPLOYEE");
            
            // Admin Users
            createUser("admin@nexustech.com", "Admin@2024", "ADMIN", "System Administrator", "IT", "System Admin", null);
            createUser("david.rodriguez@nexustech.com", "David@2024", "ADMIN", "David Rodriguez", "IT", "IT Director", null);
            createUser("lisa.chen@nexustech.com", "Lisa@2024", "ADMIN", "Lisa Chen", "Operations", "Operations Director", null);
            
            // Managers
            createUser("michael.thompson@nexustech.com", "Michael@123", "MANAGER", "Michael Thompson", "Engineering", "Engineering Manager", null);
            createUser("sarah.wilson@nexustech.com", "Sarah@456", "MANAGER", "Sarah Wilson", "Marketing", "Marketing Manager", null);
            
            // Employees under Michael Thompson
            createUser("john.doe@nexustech.com", "John@789", "EMPLOYEE", "John Doe", "Engineering", "Software Developer", 4L);
            createUser("jane.smith@nexustech.com", "Jane@321", "EMPLOYEE", "Jane Smith", "Engineering", "Frontend Developer", 4L);
            
            // Employees under Sarah Wilson
            createUser("mike.johnson@nexustech.com", "Mike@654", "EMPLOYEE", "Mike Johnson", "Marketing", "Marketing Specialist", 5L);
            createUser("emily.davis@nexustech.com", "Emily@987", "EMPLOYEE", "Emily Davis", "HR", "HR Specialist", 5L);
            createUser("robert.brown@nexustech.com", "Robert@147", "EMPLOYEE", "Robert Brown", "Finance", "Financial Analyst", 5L);
            
            System.out.println("✅ Users initialized");
        }
    }
    
    private void createUser(String email, String password, String role, String name, String department, String position, Long managerId) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setDepartment(department);
        user.setManagerId(managerId);
        user.setStatus("ACTIVE");
        user = userRepository.save(user);
        
        Employee employee = new Employee();
        employee.setName(name);
        employee.setEmail(email);
        employee.setDepartment(department);
        employee.setPosition(position);
        employee.setUser(user);
        employeeRepository.save(employee);
    }
    
    private void initLeaveBalances() {
        List<User> employees = userRepository.findAll();
        List<LeaveType> leaveTypes = leaveTypeService.getAllLeaveTypes();
        
        for (User employee : employees) {
            for (LeaveType leaveType : leaveTypes) {
                // Check if balance already exists
                Optional<LeaveBalance> existing = leaveBalanceRepository
                    .findByEmployeeIdAndLeaveTypeId(employee.getId(), leaveType.getId());
                
                if (existing.isEmpty()) {
                    LeaveBalance balance = new LeaveBalance();
                    balance.setEmployeeId(employee.getId());
                    balance.setLeaveTypeId(leaveType.getId());
                    balance.setTotalDays(leaveType.getMaxDaysPerYear());
                    balance.setRemainingDays(leaveType.getMaxDaysPerYear());
                    leaveBalanceRepository.save(balance);
                }
            }
        }
        System.out.println("✅ Leave balances initialized for all users and leave types");
    }
    
    private void initSampleLeaveRequests() {
        if (leaveRequestRepository.count() == 0) {
            // John Doe (ID: 6) - Employee
            createLeaveRequest(6L, 1L, "2025-02-15", "2025-02-17", 3, "Family vacation", "APPROVED", -10);
            createLeaveRequest(6L, 2L, "2025-03-20", "2025-03-21", 2, "Medical checkup", "PENDING", -5);
            
            // Jane Smith (ID: 7) - Employee  
            createLeaveRequest(7L, 1L, "2025-01-10", "2025-01-12", 3, "Personal work", "APPROVED", -15);
            createLeaveRequest(7L, 3L, "2025-04-05", "2025-04-06", 2, "Family function", "PENDING", -2);
            
            // Mike Johnson (ID: 8) - Employee
            createLeaveRequest(8L, 2L, "2025-02-01", "2025-02-01", 1, "Fever", "APPROVED", -20);
            createLeaveRequest(8L, 1L, "2025-05-10", "2025-05-14", 5, "Wedding", "PENDING", -3);
            
            // Emily Davis (ID: 9) - Employee
            createLeaveRequest(9L, 1L, "2025-01-15", "2025-01-20", 6, "Vacation", "APPROVED", -25);
            createLeaveRequest(9L, 3L, "2025-03-10", "2025-03-10", 1, "Personal", "REJECTED", -8);
            
            // Robert Brown (ID: 10) - Employee
            createLeaveRequest(10L, 1L, "2025-02-05", "2025-02-07", 3, "Travel", "APPROVED", -18);
            createLeaveRequest(10L, 2L, "2025-04-15", "2025-04-17", 3, "Sick", "APPROVED", -12);
            
            System.out.println("✅ Sample leave requests created for all employees (2025-2026)");
        }
    }
    
    private void createLeaveRequest(Long empId, Long typeId, String startDate, String endDate, 
                                  int days, String reason, String status, int daysAgo) {
        LeaveRequest request = new LeaveRequest();
        request.setEmployeeId(empId);
        request.setLeaveTypeId(typeId);
        request.setStartDate(java.time.LocalDate.parse(startDate));
        request.setEndDate(java.time.LocalDate.parse(endDate));
        request.setTotalDays(days);
        request.setReason(reason);
        request.setStatus(status);
        request.setAppliedOn(java.time.LocalDate.now().plusDays(daysAgo));
        leaveRequestRepository.save(request);
    }
}

