package com.example.ELMSBackend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ELMSBackend.entity.LeaveBalance;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {

    Optional<LeaveBalance>
    findByEmployeeIdAndLeaveTypeId(Long empID, Long typeId);
    
    List<LeaveBalance> findByEmployeeId(Long employeeId);
    
}
