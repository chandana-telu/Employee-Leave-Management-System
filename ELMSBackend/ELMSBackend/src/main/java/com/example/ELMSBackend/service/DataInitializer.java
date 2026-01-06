package com.example.ELMSBackend.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.example.ELMSBackend.entity.*;
import com.example.ELMSBackend.repository.*;
import java.util.Arrays;
import java.util.List;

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

    public DataInitializer(LeaveTypeService leaveTypeService) {
        this.leaveTypeService = leaveTypeService;
    }

    @PostConstruct
    public void initData() {
        initRoles();
        initLeaveTypes();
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
        
        // Create default leave types only if none exist
        if (leaveTypeService.getAllLeaveTypes().isEmpty()) {
            List<LeaveType> defaultTypes = Arrays.asList(
                new LeaveType("Annual Leave", 20, true, true, false),
                new LeaveType("Sick Leave", 10, true, false, true),
                new LeaveType("Casual Leave", 12, true, false, false),
                new LeaveType("Maternity Leave", 90, true, false, true),
                new LeaveType("Paternity Leave", 15, true, false, true),
                new LeaveType("Unpaid Leave", 30, false, false, false)
            );

            defaultTypes.forEach(type -> {
                leaveTypeService.saveLeaveType(type);
                System.out.println("✅ Created leave type: " + type.getName());
            });
        }
        
        System.out.println("ℹ️ Total leave types in database: " + leaveTypeService.getAllLeaveTypes().size());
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
            
            // Managers (no managerId - they are managers themselves)
            createUser("michael.thompson@nexustech.com", "Michael@123", "MANAGER", "Michael Thompson", "Engineering", "Engineering Manager", null);
            createUser("sarah.wilson@nexustech.com", "Sarah@456", "MANAGER", "Sarah Wilson", "Marketing", "Marketing Manager", null);
            
            // Employees under Michael Thompson (ID: 4)
            createUser("john.doe@nexustech.com", "John@789", "EMPLOYEE", "John Doe", "Engineering", "Software Developer", 4L);
            createUser("jane.smith@nexustech.com", "Jane@321", "EMPLOYEE", "Jane Smith", "Engineering", "Frontend Developer", 4L);
            
            // Employees under Sarah Wilson (ID: 5)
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
        if (leaveBalanceRepository.count() == 0) {
            List<User> employees = userRepository.findAll();
            
            for (User employee : employees) {
                Long empId = employee.getId();
                
                // Annual Leave - different remaining days based on usage
                LeaveBalance annualLeave = new LeaveBalance();
                annualLeave.setEmployeeId(empId);
                annualLeave.setLeaveTypeId(1L);
                annualLeave.setTotalDays(20);
                int annualRemaining = switch (empId.intValue()) {
                    case 6 -> 17; // John: 3 used
                    case 7 -> 17; // Jane: 3 used  
                    case 8 -> 20; // Mike: 0 used (pending)
                    case 9 -> 14; // Emily: 6 used
                    case 10 -> 17; // Robert: 3 used
                    default -> 20;
                };
                annualLeave.setRemainingDays(annualRemaining);
                leaveBalanceRepository.save(annualLeave);
                
                // Sick Leave
                LeaveBalance sickLeave = new LeaveBalance();
                sickLeave.setEmployeeId(empId);
                sickLeave.setLeaveTypeId(2L);
                sickLeave.setTotalDays(10);
                int sickRemaining = switch (empId.intValue()) {
                    case 8 -> 9; // Mike: 1 used
                    case 10 -> 7; // Robert: 3 used
                    default -> 10;
                };
                sickLeave.setRemainingDays(sickRemaining);
                leaveBalanceRepository.save(sickLeave);
                
                // Casual Leave
                LeaveBalance casualLeave = new LeaveBalance();
                casualLeave.setEmployeeId(empId);
                casualLeave.setLeaveTypeId(3L);
                casualLeave.setTotalDays(12);
                casualLeave.setRemainingDays(12); // No casual leaves used yet
                leaveBalanceRepository.save(casualLeave);
            }
            System.out.println("✅ Leave balances initialized with realistic data");
        }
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

