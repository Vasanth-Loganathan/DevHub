package com.devhub.devhub_backend.api.tester;

import com.devhub.devhub_backend.api.endpoint.ApiEndpoint;
import com.devhub.devhub_backend.api.endpoint.ApiEndpointRepository;
import com.devhub.devhub_backend.api.tester.dto.ProxyRequest;
import com.devhub.devhub_backend.api.tester.dto.ProxyResponse;
import com.devhub.devhub_backend.user.User;
import com.devhub.devhub_backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProxyTesterService {

    private final RequestLogRepository requestLogRepository;
    private final ApiEndpointRepository endpointRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public ProxyResponse sendRequest(ProxyRequest request) {
        User currentUser = getCurrentUser();

        HttpHeaders httpHeaders = new HttpHeaders();
        if (request.getHeaders() != null) {
            request.getHeaders().forEach(httpHeaders::set);
        }
        if (!httpHeaders.containsKey("Content-Type")) {
            httpHeaders.setContentType(MediaType.APPLICATION_JSON);
        }

        HttpEntity<String> entity = new HttpEntity<>(
                request.getBody(), httpHeaders);

        long startTime = System.currentTimeMillis();
        ResponseEntity<String> response;

        try {
            response = restTemplate.exchange(
                    request.getUrl(),
                    HttpMethod.valueOf(request.getMethod()),
                    entity,
                    String.class
            );
        } catch (org.springframework.web.client.HttpClientErrorException |
                 org.springframework.web.client.HttpServerErrorException e) {
            response = ResponseEntity
                    .status(e.getStatusCode())
                    .body(e.getResponseBodyAsString());
        }

        long responseTimeMs = System.currentTimeMillis() - startTime;

        Map<String, String> responseHeaders = new HashMap<>();
        response.getHeaders().forEach((key, values) ->
                responseHeaders.put(key, String.join(", ", values)));

        ApiEndpoint endpoint = null;
        if (request.getEndpointId() != null) {
            endpoint = endpointRepository
                    .findById(request.getEndpointId())
                    .orElse(null);
        }

        String requestHeadersJson = null;
        if (request.getHeaders() != null && !request.getHeaders().isEmpty()) {
            try {
                requestHeadersJson = new com.fasterxml.jackson.databind
                        .ObjectMapper()
                        .writeValueAsString(request.getHeaders());
            } catch (Exception ignored) {}
        }

        String responseHeadersJson = null;
        if (!responseHeaders.isEmpty()) {
            try {
                responseHeadersJson = new com.fasterxml.jackson.databind
                        .ObjectMapper()
                        .writeValueAsString(responseHeaders);
            } catch (Exception ignored) {}
        }

        RequestLog log = RequestLog.builder()
                .method(request.getMethod())
                .url(request.getUrl())
                .requestHeaders(requestHeadersJson)
                .requestBody(request.getBody())
                .statusCode(response.getStatusCode().value())
                .responseBody(response.getBody())
                .responseHeaders(responseHeadersJson)
                .responseTimeMs(responseTimeMs)
                .endpoint(endpoint)
                .executedBy(currentUser)
                .build();

        RequestLog savedLog = requestLogRepository.save(log);

        return ProxyResponse.builder()
                .id(savedLog.getId())
                .method(request.getMethod())
                .url(request.getUrl())
                .statusCode(response.getStatusCode().value())
                .responseBody(response.getBody())
                .responseHeaders(responseHeaders)
                .responseTimeMs(responseTimeMs)
                .executedAt(savedLog.getExecutedAt())
                .build();
    }

    public List<ProxyResponse> getRequestLogs(String endpointId) {
        return requestLogRepository
                .findByEndpointIdOrderByExecutedAtDesc(endpointId)
                .stream()
                .map(this::toProxyResponse)
                .collect(Collectors.toList());
    }

    public List<ProxyResponse> getRecentLogs(String endpointId) {
        return requestLogRepository
                .findTop5ByEndpointIdOrderByExecutedAtDesc(endpointId)
                .stream()
                .map(this::toProxyResponse)
                .collect(Collectors.toList());
    }

    public List<ProxyResponse> getMyRecentLogs() {
        User currentUser = getCurrentUser();
        return requestLogRepository
                .findTop20ByExecutedByIdOrderByExecutedAtDesc(
                        currentUser.getId())
                .stream()
                .map(this::toProxyResponse)
                .collect(Collectors.toList());
    }

    private ProxyResponse toProxyResponse(RequestLog log) {
        return ProxyResponse.builder()
                .id(log.getId())
                .method(log.getMethod())
                .url(log.getUrl())
                .statusCode(log.getStatusCode())
                .requestHeaders(log.getRequestHeaders())
                .requestBody(log.getRequestBody())
                .responseBody(log.getResponseBody())
                .responseHeaders(parseResponseHeaders(
                        log.getResponseHeaders()))
                .responseTimeMs(log.getResponseTimeMs())
                .executedAt(log.getExecutedAt())
                .build();
    }

    private Map<String, String> parseResponseHeaders(String headers) {
        if (headers == null || headers.isEmpty()) {
            return new HashMap<>();
        }
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                    new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(headers,
                    new com.fasterxml.jackson.core.type.TypeReference
                            <Map<String, String>>() {});
        } catch (Exception e) {
            return new HashMap<>();
        }
    }
}