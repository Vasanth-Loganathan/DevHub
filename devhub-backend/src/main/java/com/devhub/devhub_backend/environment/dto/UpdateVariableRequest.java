package com.devhub.devhub_backend.environment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateVariableRequest {

    @NotBlank(message = "Value is required")
    private String value;

    @JsonProperty("secret")
    private boolean secret;
}