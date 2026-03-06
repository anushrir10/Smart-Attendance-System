package com.attendance.dto;

import com.attendance.entity.ClassSession;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionResponse {
    private Long id;
    private String subject;
    private String topic;
    private String teacherName;
    private String teacherEmail;
    private ClassSession.SessionStatus status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
    private long studentCount;
    private boolean alreadyMarked;
}
