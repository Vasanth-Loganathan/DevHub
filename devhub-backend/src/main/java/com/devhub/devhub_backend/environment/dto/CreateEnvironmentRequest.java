package com.devhub.devhub_backend.environment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateEnvironmentRequest {

    @NotBlank(message = "Environment name is required")
    private String name;
}