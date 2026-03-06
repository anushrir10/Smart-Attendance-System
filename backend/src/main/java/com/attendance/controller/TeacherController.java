package com.attendance.controller;

import com.attendance.dto.CreateSessionRequest;
import com.attendance.dto.SessionResponse;
import com.attendance.entity.AttendanceRecord;
import com.attendance.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher")
@RequiredArgsConstructor
public class TeacherController {

    private final AttendanceService attendanceService;

    @PostMapping("/sessions")
    public ResponseEntity<SessionResponse> createSession(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreateSessionRequest request) {
        SessionResponse session = attendanceService.createSession(userDetails.getUsername(), request);
        return ResponseEntity.ok(session);
    }

    @PutMapping("/sessions/{sessionId}/close")
    public ResponseEntity<SessionResponse> closeSession(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long sessionId) {
        SessionResponse session = attendanceService.closeSession(sessionId, userDetails.getUsername());
        return ResponseEntity.ok(session);
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<SessionResponse>> getMySessions(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<SessionResponse> sessions = attendanceService.getTeacherSessions(userDetails.getUsername());
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/sessions/{sessionId}/attendance")
    public ResponseEntity<List<AttendanceRecord>> getSessionAttendance(@PathVariable @NonNull Long sessionId) {
        List<AttendanceRecord> records = attendanceService.getSessionAttendance(sessionId);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, String>> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(Map.of("email", userDetails.getUsername(), "role", "TEACHER"));
    }
}
