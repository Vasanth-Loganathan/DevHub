package com.devhub.devhub_backend.api.tester.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Map;

@Data
public class ProxyRequest {

    @NotBlank(message = "Method is required")
    private String method;

    @NotBlank(message = "URL is required")
    private String url;

    private Map<String, String> headers;

    private String body;

    private String endpointId;
}