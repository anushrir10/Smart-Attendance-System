package com.attendance.service;

import com.attendance.dto.*;
import com.attendance.entity.AttendanceRecord;
import com.attendance.entity.ClassSession;
import com.attendance.entity.User;
import com.attendance.repository.AttendanceRepository;
import com.attendance.repository.ClassSessionRepository;
import com.attendance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final UserRepository userRepository;
    private final ClassSessionRepository sessionRepository;
    private final AttendanceRepository attendanceRepository;

    // ===================== TEACHER OPERATIONS =====================

    @Transactional
    @SuppressWarnings("null")
    public SessionResponse createSession(String teacherEmail, CreateSessionRequest request) {
        User teacher = (User) getUserByEmail(teacherEmail);
        ClassSession session = ClassSession.builder()
                .subject(request.getSubject())
                .topic(request.getTopic())
                .teacher(teacher)
                .status(ClassSession.SessionStatus.ACTIVE)
                .startTime(LocalDateTime.now())
                .build();
        ClassSession saved = (ClassSession) sessionRepository.save(session);
        return mapSessionToResponse(saved, null);
    }

    @Transactional
    @SuppressWarnings("null")
    public SessionResponse closeSession(Long sessionId, String teacherEmail) {
        User teacher = (User) getUserByEmail(teacherEmail);
        ClassSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("Unauthorized: You don't own this session");
        }

        session.setStatus(ClassSession.SessionStatus.CLOSED);
        session.setEndTime(LocalDateTime.now());
        ClassSession updated = (ClassSession) sessionRepository.save(session);
        return mapSessionToResponse(updated, null);
    }

    @SuppressWarnings("null")
    public List<SessionResponse> getTeacherSessions(String teacherEmail) {
        User teacher = (User) getUserByEmail(teacherEmail);
        return sessionRepository.findByTeacherOrderByCreatedAtDesc(teacher)
                .stream()
                .map(s -> mapSessionToResponse(s, null))
                .collect(Collectors.toList());
    }

    @SuppressWarnings("null")
    public List<AttendanceRecord> getSessionAttendance(@NonNull Long sessionId) {
        ClassSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        return attendanceRepository.findBySessionWithDetails(session);
    }

    // ===================== STUDENT OPERATIONS =====================

    public List<SessionResponse> getActiveSessions(String studentEmail) {
        User student = (User) getUserByEmail(studentEmail);
        return sessionRepository.findByStatus(ClassSession.SessionStatus.ACTIVE)
                .stream()
                .map(s -> {
                    boolean marked = attendanceRepository.existsByStudentAndSession(student, s);
                    return mapSessionToResponse(s, marked);
                })
                .collect(Collectors.toList());
    }

    public List<SessionResponse> getAllSessions(String studentEmail) {
        User student = (User) getUserByEmail(studentEmail);
        return sessionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(s -> {
                    boolean marked = attendanceRepository.existsByStudentAndSession(student, s);
                    return mapSessionToResponse(s, marked);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    @SuppressWarnings("null")
    public AttendanceRecord markAttendance(Long sessionId, String studentEmail) {
        User student = (User) getUserByEmail(studentEmail);
        ClassSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (session.getStatus() != ClassSession.SessionStatus.ACTIVE) {
            throw new RuntimeException("Session is not active");
        }

        if (attendanceRepository.existsByStudentAndSession(student, session)) {
            throw new RuntimeException("Attendance already marked for this session");
        }

        AttendanceRecord record = AttendanceRecord.builder()
                .student(student)
                .session(session)
                .status(AttendanceRecord.AttendanceStatus.PRESENT)
                .build();

        return (AttendanceRecord) attendanceRepository.save(record);
    }

    public StudentAttendanceDto getMyAttendance(String studentEmail) {
        User student = (User) getUserByEmail(studentEmail);
        long totalSessions = sessionRepository.count();
        long presentCount = attendanceRepository.countPresentByStudent(student);
        long absentCount = totalSessions - presentCount;
        double percentage = totalSessions > 0 ? (double) presentCount / totalSessions * 100 : 0.0;

        return StudentAttendanceDto.builder()
                .studentId(student.getId())
                .studentName(student.getName())
                .studentEmail(student.getEmail())
                .studentCode(student.getStudentId())
                .totalSessions(totalSessions)
                .presentCount(presentCount)
                .absentCount(absentCount)
                .attendancePercentage(Math.round(percentage * 100.0) / 100.0)
                .riskLevel(getRiskLevel(percentage))
                .build();
    }

    // ===================== DASHBOARD =====================

    public DashboardResponse getDashboard() {
        long totalStudents = userRepository.findByRole(User.Role.STUDENT).size();
        long totalTeachers = userRepository.findByRole(User.Role.TEACHER).size();
        long totalSessions = sessionRepository.count();
        long activeSessions = sessionRepository.findByStatus(ClassSession.SessionStatus.ACTIVE).size();

        List<User> students = userRepository.findByRole(User.Role.STUDENT);
        long totalSessionCount = sessionRepository.count();

        List<StudentAttendanceDto> attendanceList = students.stream()
                .map(student -> {
                    long presentCount = attendanceRepository.countPresentByStudent(student);
                    long absentCount = totalSessionCount - presentCount;
                    double percentage = totalSessionCount > 0
                            ? (double) presentCount / totalSessionCount * 100
                            : 0.0;
                    return StudentAttendanceDto.builder()
                            .studentId(student.getId())
                            .studentName(student.getName())
                            .studentEmail(student.getEmail())
                            .studentCode(student.getStudentId())
                            .totalSessions(totalSessionCount)
                            .presentCount(presentCount)
                            .absentCount(absentCount)
                            .attendancePercentage(Math.round(percentage * 100.0) / 100.0)
                            .riskLevel(getRiskLevel(percentage))
                            .build();
                })
                .collect(Collectors.toList());

        long atRiskStudents = attendanceList.stream()
                .filter(s -> "AT_RISK".equals(s.getRiskLevel()))
                .count();
        long criticalStudents = attendanceList.stream()
                .filter(s -> "CRITICAL".equals(s.getRiskLevel()))
                .count();

        return DashboardResponse.builder()
                .totalStudents(totalStudents)
                .totalTeachers(totalTeachers)
                .totalSessions(totalSessions)
                .activeSessions(activeSessions)
                .atRiskStudents(atRiskStudents)
                .criticalStudents(criticalStudents)
                .studentAttendanceList(attendanceList)
                .build();
    }

    // ===================== HELPERS =====================

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    private String getRiskLevel(double percentage) {
        if (percentage < 60.0)
            return "CRITICAL";
        if (percentage < 75.0)
            return "AT_RISK";
        return "SAFE";
    }

    private SessionResponse mapSessionToResponse(ClassSession session, Boolean alreadyMarked) {
        long studentCount = attendanceRepository.findBySession(session).size();
        return SessionResponse.builder()
                .id(session.getId())
                .subject(session.getSubject())
                .topic(session.getTopic())
                .teacherName(session.getTeacher().getName())
                .teacherEmail(session.getTeacher().getEmail())
                .status(session.getStatus())
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .createdAt(session.getCreatedAt())
                .studentCount(studentCount)
                .alreadyMarked(alreadyMarked != null && alreadyMarked)
                .build();
    }
}
