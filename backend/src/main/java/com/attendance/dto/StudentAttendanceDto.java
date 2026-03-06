package com.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAttendanceDto {
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentCode;
    private long totalSessions;
    private long presentCount;
    private long absentCount;
    private double attendancePercentage;
    private String riskLevel; // "SAFE", "AT_RISK", "CRITICAL"
}
