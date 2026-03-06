package com.attendance.repository;

import com.attendance.entity.ClassSession;
import com.attendance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassSessionRepository extends JpaRepository<ClassSession, Long> {
    List<ClassSession> findByTeacher(User teacher);

    List<ClassSession> findByStatus(ClassSession.SessionStatus status);

    List<ClassSession> findByTeacherOrderByCreatedAtDesc(User teacher);

    List<ClassSession> findAllByOrderByCreatedAtDesc();
}
