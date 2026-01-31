package com.example.ELMSBackend.repository;

import com.example.ELMSBackend.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    
    List<LeaveRequest> findByEmployeeId(Long employeeId);
    List<LeaveRequest> findByEmployeeIdOrderByAppliedOnDesc(Long employeeId);
    List<LeaveRequest> findByEmployeeIdInOrderByAppliedOnDesc(List<Long> employeeIds);
    List<LeaveRequest> findByEmployeeIdInAndStartDateGreaterThanEqualOrderByAppliedOnDesc(List<Long> employeeIds, LocalDate startDate);
    List<LeaveRequest> findByEmployeeIdInAndStatusAndStartDateLessThan(List<Long> employeeIds, String status, LocalDate startDate);
    List<LeaveRequest> findByStatusAndStartDateLessThan(String status, LocalDate startDate);
    
    List<LeaveRequest> findByStatus(String status);
    List<LeaveRequest> findByEmployeeIdInAndStatus(List<Long> employeeIds, String status);
    
    // New methods for admin functionality
    List<LeaveRequest> findByStartDateBetween(LocalDate startDate, LocalDate endDate);
    List<LeaveRequest> findByStartDateLessThanEqualAndEndDateGreaterThanEqualAndStatus(LocalDate startDate, LocalDate endDate, String status);
    
    long countByStatus(String status);
    
    long countByStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
        String status, LocalDate startDate, LocalDate endDate);
    
    long countByStatusAndStartDateBetween(String status, LocalDate startDate, LocalDate endDate);
    
    List<LeaveRequest> findByEmployeeIdInAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
        List<Long> employeeIds, String status, LocalDate startDate, LocalDate endDate);
    
    List<LeaveRequest> findByEmployeeIdInAndStatusAndStartDateBetween(
        List<Long> employeeIds, String status, LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT lr.leaveTypeId, lt.name, COUNT(lr) FROM LeaveRequest lr " +
           "JOIN LeaveType lt ON lr.leaveTypeId = lt.id " +
           "WHERE MONTH(lr.startDate) = :month GROUP BY lr.leaveTypeId, lt.name")
    List<Object[]> getMonthlyReport(@Param("month") int month);
    
    @Query("SELECT lr FROM LeaveRequest lr WHERE MONTH(lr.startDate) = :month")
    List<LeaveRequest> findByMonth(@Param("month") int month);
}