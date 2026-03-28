package com.devhub.devhub_backend.api.tester;

import com.devhub.devhub_backend.api.endpoint.ApiEndpoint;
import com.devhub.devhub_backend.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "request_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String method;

    @Column(nullable = false)
    private String url;

    @Column(columnDefinition = "TEXT")
    private String requestHeaders;

    @Column(columnDefinition = "TEXT")
    private String requestBody;

    @Column
    private int statusCode;

    @Column(columnDefinition = "TEXT")
    private String responseBody;

    @Column(columnDefinition = "TEXT")
    private String responseHeaders;

    @Column
    private long responseTimeMs;

    @ManyToOne
    @JoinColumn(name = "endpoint_id")
    private ApiEndpoint endpoint;

    @ManyToOne
    @JoinColumn(name = "executed_by")
    private User executedBy;

    @Column(name = "executed_at")
    private LocalDateTime executedAt;

    @PrePersist
    protected void onCreate() {
        executedAt = LocalDateTime.now();
    }
}