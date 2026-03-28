package com.devhub.devhub_backend.bug.dto;

import com.devhub.devhub_backend.bug.BugSeverity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateBugRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Severity is required")
    private BugSeverity severity;

    private String assigneeId;
    private String linkedEndpointId;
}