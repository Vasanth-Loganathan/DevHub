package com.devhub.devhub_backend.api.tester.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
public class ProxyResponse {
    private String id;
    private String method;
    private String url;
    private int statusCode;
    private String requestHeaders;
    private String requestBody;
    private String responseBody;
    private Map<String, String> responseHeaders;
    private long responseTimeMs;
    private LocalDateTime executedAt;
}