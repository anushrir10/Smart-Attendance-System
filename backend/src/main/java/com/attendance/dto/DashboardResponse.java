package com.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private long totalStudents;
    private long totalTeachers;
    private long totalSessions;
    private long activeSessions;
    private long atRiskStudents;
    private long criticalStudents;
    private List<StudentAttendanceDto> studentAttendanceList;
}
