package com.devhub.devhub_backend.environment;

import com.devhub.devhub_backend.environment.dto.CreateEnvironmentRequest;
import com.devhub.devhub_backend.environment.dto.CreateVariableRequest;
import com.devhub.devhub_backend.environment.dto.EnvironmentResponse;
import com.devhub.devhub_backend.environment.dto.UpdateVariableRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams/{teamId}/environments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EnvironmentController {

    private final EnvironmentService environmentService;

    @GetMapping
    public ResponseEntity<List<EnvironmentResponse>> getEnvironments(
            @PathVariable String teamId) {
        return ResponseEntity.ok(
                environmentService.getEnvironments(teamId));
    }

    @GetMapping("/{envId}")
    public ResponseEntity<EnvironmentResponse> getEnvironment(
            @PathVariable String teamId,
            @PathVariable String envId,
            @RequestParam(defaultValue = "false")
            boolean revealSecrets) {
        return ResponseEntity.ok(environmentService.getEnvironment(
                teamId, envId, revealSecrets));
    }

    @PostMapping
    public ResponseEntity<EnvironmentResponse> createEnvironment(
            @PathVariable String teamId,
            @Valid @RequestBody CreateEnvironmentRequest request) {
        return ResponseEntity.ok(
                environmentService.createEnvironment(teamId, request));
    }

    @DeleteMapping("/{envId}")
    public ResponseEntity<Void> deleteEnvironment(
            @PathVariable String teamId,
            @PathVariable String envId) {
        environmentService.deleteEnvironment(teamId, envId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{envId}/variables")
    public ResponseEntity<EnvironmentResponse> addVariable(
            @PathVariable String teamId,
            @PathVariable String envId,
            @Valid @RequestBody CreateVariableRequest request) {
        return ResponseEntity.ok(environmentService.addVariable(
                teamId, envId, request));
    }

    @PutMapping("/{envId}/variables/{variableId}")
    public ResponseEntity<EnvironmentResponse> updateVariable(
            @PathVariable String teamId,
            @PathVariable String envId,
            @PathVariable String variableId,
            @Valid @RequestBody UpdateVariableRequest request) {
        return ResponseEntity.ok(environmentService.updateVariable(
                teamId, envId, variableId, request));
    }

    @DeleteMapping("/{envId}/variables/{variableId}")
    public ResponseEntity<Void> deleteVariable(
            @PathVariable String teamId,
            @PathVariable String variableId) {
        environmentService.deleteVariable(teamId, variableId);
        return ResponseEntity.noContent().build();
    }
}