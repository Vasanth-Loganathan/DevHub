package com.devhub.devhub_backend.api.tester;

import com.devhub.devhub_backend.api.tester.dto.ProxyRequest;
import com.devhub.devhub_backend.api.tester.dto.ProxyResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tester")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProxyTesterController {

    private final ProxyTesterService proxyTesterService;

    @PostMapping("/send")
    public ResponseEntity<ProxyResponse> sendRequest(
            @Valid @RequestBody ProxyRequest request) {
        return ResponseEntity.ok(
                proxyTesterService.sendRequest(request));
    }

    @GetMapping("/logs/me")
    public ResponseEntity<List<ProxyResponse>> getMyLogs() {
        return ResponseEntity.ok(
                proxyTesterService.getMyRecentLogs());
    }

    @GetMapping("/logs/{endpointId}")
    public ResponseEntity<List<ProxyResponse>> getLogs(
            @PathVariable String endpointId) {
        return ResponseEntity.ok(
                proxyTesterService.getRequestLogs(endpointId));
    }

    @GetMapping("/logs/{endpointId}/recent")
    public ResponseEntity<List<ProxyResponse>> getRecentLogs(
            @PathVariable String endpointId) {
        return ResponseEntity.ok(
                proxyTesterService.getRecentLogs(endpointId));
    }
}