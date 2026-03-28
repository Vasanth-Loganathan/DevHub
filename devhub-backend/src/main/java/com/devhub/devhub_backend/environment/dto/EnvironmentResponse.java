package com.devhub.devhub_backend.environment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class EnvironmentResponse {
    private String id;
    private String name;
    private String teamId;
    private String createdBy;
    private LocalDateTime createdAt;
    private List<VariableDto> variables;

    @Data
    @Builder
    public static class VariableDto {
        private String id;
        private String key;
        private String value;
        @JsonProperty("secret")
        private boolean secret;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}