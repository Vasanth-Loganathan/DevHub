package com.devhub.devhub_backend.api.tester;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequestLogRepository
        extends JpaRepository<RequestLog, String> {
    List<RequestLog> findTop5ByEndpointIdOrderByExecutedAtDesc(
            String endpointId);
    List<RequestLog> findByEndpointIdOrderByExecutedAtDesc(
            String endpointId);
    List<RequestLog> findTop20ByExecutedByIdOrderByExecutedAtDesc(
            String userId);
    void deleteByEndpointId(String endpointId);
    void deleteByEndpointIdIn(List<String> endpointIds);
}