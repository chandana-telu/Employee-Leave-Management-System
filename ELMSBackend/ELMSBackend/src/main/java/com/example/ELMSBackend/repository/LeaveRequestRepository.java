package com.example.ELMSBackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.ELMSBackend.entity.LeaveRequest;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long>{
    
    List<LeaveRequest> findByEmployeeId(Long employeeId);
    
    @Query("""
            SELECT lr.leaveTypeId, COUNT(lr)
            FROM LeaveRequest lr
            WHERE MONTH(lr.startDate) = :month
            GROUP BY lr.leaveTypeId
            """)
    List<Object[]> getMonthlyReport(int month);
    
     @Query("""
            SELECT lr
            FROM LeaveRequest lr
            WHERE MONTH(lr.startDate) = :month
            """)
    List<LeaveRequest> findByMonth(int month);
}
