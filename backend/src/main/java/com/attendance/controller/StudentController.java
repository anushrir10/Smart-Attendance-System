package com.attendance.controller;

import com.attendance.dto.SessionResponse;
import com.attendance.dto.StudentAttendanceDto;
import com.attendance.entity.AttendanceRecord;
import com.attendance.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final AttendanceService attendanceService;

    @GetMapping("/sessions/active")
    public ResponseEntity<List<SessionResponse>> getActiveSessions(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<SessionResponse> sessions = attendanceService.getActiveSessions(userDetails.getUsername());
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/sessions/all")
    public ResponseEntity<List<SessionResponse>> getAllSessions(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<SessionResponse> sessions = attendanceService.getAllSessions(userDetails.getUsername());
        return ResponseEntity.ok(sessions);
    }

    @PostMapping("/sessions/{sessionId}/mark")
    public ResponseEntity<Map<String, String>> markAttendance(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long sessionId) {
        AttendanceRecord record = attendanceService.markAttendance(sessionId, userDetails.getUsername());
        return ResponseEntity.ok(Map.of(
                "message", "Attendance marked successfully",
                "status", record.getStatus().name(),
                "sessionId", sessionId.toString()));
    }

    @GetMapping("/my-attendance")
    public ResponseEntity<StudentAttendanceDto> getMyAttendance(
            @AuthenticationPrincipal UserDetails userDetails) {
        StudentAttendanceDto dto = attendanceService.getMyAttendance(userDetails.getUsername());
        return ResponseEntity.ok(dto);
    }
}
