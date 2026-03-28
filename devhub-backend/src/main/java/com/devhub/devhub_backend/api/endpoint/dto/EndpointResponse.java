package com.devhub.devhub_backend.api.endpoint.dto;

import com.devhub.devhub_backend.api.endpoint.HttpMethod;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class EndpointResponse {
    private String id;
    private HttpMethod method;
    private String url;
    private String description;
    private String headers;
    private String requestBody;
    private String expectedResponse;
    private String collectionId;
    private String collectionName;
    private String createdBy;
    private LocalDateTime createdAt;
}