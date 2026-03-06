package com.attendance.repository;

import com.attendance.entity.AttendanceRecord;
import com.attendance.entity.ClassSession;
import com.attendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {

    List<AttendanceRecord> findByStudent(User student);

    List<AttendanceRecord> findBySession(ClassSession session);

    Optional<AttendanceRecord> findByStudentAndSession(User student, ClassSession session);

    boolean existsByStudentAndSession(User student, ClassSession session);

    long countByStudentAndStatus(User student, AttendanceRecord.AttendanceStatus status);

    long countByStudent(User student);

    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.student = :student AND ar.status = 'PRESENT'")
    long countPresentByStudent(@Param("student") User student);

    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.student = :student")
    long countTotalByStudent(@Param("student") User student);

    @Query("SELECT ar FROM AttendanceRecord ar JOIN FETCH ar.student JOIN FETCH ar.session WHERE ar.session = :session")
    List<AttendanceRecord> findBySessionWithDetails(@Param("session") ClassSession session);
}
