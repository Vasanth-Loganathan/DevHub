package com.devhub.devhub_backend.api.endpoint;

import com.devhub.devhub_backend.api.endpoint.dto.CreateEndpointRequest;
import com.devhub.devhub_backend.api.endpoint.dto.EndpointResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collections/{collectionId}/endpoints")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ApiEndpointController {

    private final ApiEndpointService endpointService;

    @GetMapping
    public ResponseEntity<List<EndpointResponse>> getEndpoints(
            @PathVariable String collectionId) {
        return ResponseEntity.ok(
                endpointService.getEndpoints(collectionId));
    }

    @PostMapping
    public ResponseEntity<EndpointResponse> createEndpoint(
            @PathVariable String collectionId,
            @RequestParam String teamId,
            @Valid @RequestBody CreateEndpointRequest request) {
        return ResponseEntity.ok(endpointService.createEndpoint(
                collectionId, teamId, request));
    }

    @PutMapping("/{endpointId}")
    public ResponseEntity<EndpointResponse> updateEndpoint(
            @PathVariable String collectionId,
            @PathVariable String endpointId,
            @RequestParam String teamId,
            @Valid @RequestBody CreateEndpointRequest request) {
        return ResponseEntity.ok(endpointService.updateEndpoint(
                collectionId, endpointId, teamId, request));
    }

    @DeleteMapping("/{endpointId}")
    public ResponseEntity<Void> deleteEndpoint(
            @PathVariable String endpointId,
            @RequestParam String teamId) {
        endpointService.deleteEndpoint(teamId, endpointId);
        return ResponseEntity.noContent().build();
    }
}