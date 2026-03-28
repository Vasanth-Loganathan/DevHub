package com.devhub.devhub_backend.api.collection.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CollectionResponse {
    private String id;
    private String name;
    private String description;
    private String teamId;
    private String createdBy;
    private LocalDateTime createdAt;
    private int endpointCount;
}