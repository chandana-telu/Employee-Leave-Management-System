package com.example.ELMSBackend.repository;

import com.example.ELMSBackend.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    
    List<LeaveRequest> findByEmployeeId(Long employeeId);
    
    @Query("SELECT lr.leaveTypeId, lt.name, COUNT(lr) FROM LeaveRequest lr " +
           "JOIN LeaveType lt ON lr.leaveTypeId = lt.id " +
           "WHERE MONTH(lr.startDate) = :month GROUP BY lr.leaveTypeId, lt.name")
    List<Object[]> getMonthlyReport(@Param("month") int month);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE MONTH(lr.startDate) = :month")
    List<LeaveRequest> findByMonth(@Param("month") int month);
}
