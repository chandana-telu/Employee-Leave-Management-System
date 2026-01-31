package com.example.ELMSBackend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.ELMSBackend.entity.Employee;
import com.example.ELMSBackend.service.EmployeeService;
import com.example.ELMSBackend.service.ManagerService;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:4200")
public class EmployeeController {

    private final EmployeeService employeeService;
    private final ManagerService managerService;

    public EmployeeController(EmployeeService employeeService, ManagerService managerService) {
        this.employeeService = employeeService;
        this.managerService = managerService;
    }

    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    @PostMapping
    public ResponseEntity<Employee> createEmployee(@RequestBody Employee employee) {
        return ResponseEntity.ok(employeeService.saveEmployee(employee));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{employeeId}/team-calendar")
    public ResponseEntity<List<Map<String, Object>>> getTeamCalendar(@PathVariable Long employeeId) {
        return ResponseEntity.ok(managerService.getTeamCalendarForEmployee(employeeId));
    }
}