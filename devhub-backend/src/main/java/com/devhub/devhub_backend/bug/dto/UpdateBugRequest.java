package com.devhub.devhub_backend.bug.dto;

import com.devhub.devhub_backend.bug.BugSeverity;
import lombok.Data;

@Data
public class UpdateBugRequest {
    private String title;
    private String description;
    private BugSeverity severity;
    private String assigneeId;
    private String linkedEndpointId;
}