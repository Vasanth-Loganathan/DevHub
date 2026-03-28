package com.devhub.devhub_backend.bug.dto;

import com.devhub.devhub_backend.bug.BugSeverity;
import com.devhub.devhub_backend.bug.BugStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BugResponse {
    private String id;
    private String title;
    private String description;
    private BugSeverity severity;
    private BugStatus status;
    private String teamId;
    private String assigneeId;
    private String assigneeName;
    private String createdById;
    private String createdByName;
    private String linkedEndpointId;
    private String linkedEndpointUrl;
    private String linkedEndpointMethod;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}