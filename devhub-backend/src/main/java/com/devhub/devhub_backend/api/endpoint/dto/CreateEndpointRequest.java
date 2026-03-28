package com.devhub.devhub_backend.api.endpoint.dto;

import com.devhub.devhub_backend.api.endpoint.HttpMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateEndpointRequest {

    @NotNull(message = "Method is required")
    private HttpMethod method;

    @NotBlank(message = "URL is required")
    private String url;

    private String description;
    private String headers;
    private String requestBody;
    private String expectedResponse;
}