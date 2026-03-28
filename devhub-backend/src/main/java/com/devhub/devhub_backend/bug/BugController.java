package com.devhub.devhub_backend.bug;

import com.devhub.devhub_backend.bug.dto.BugResponse;
import com.devhub.devhub_backend.bug.dto.CreateBugRequest;
import com.devhub.devhub_backend.bug.dto.UpdateBugRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams/{teamId}/bugs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BugController {

    private final BugService bugService;

    @GetMapping
    public ResponseEntity<List<BugResponse>> getBugs(
            @PathVariable String teamId,
            @RequestParam(required = false) BugStatus status,
            @RequestParam(required = false) BugSeverity severity) {
        return ResponseEntity.ok(
                bugService.getBugs(teamId, status, severity));
    }

    @PostMapping
    public ResponseEntity<BugResponse> createBug(
            @PathVariable String teamId,
            @Valid @RequestBody CreateBugRequest request) {
        return ResponseEntity.ok(
                bugService.createBug(teamId, request));
    }

    @PutMapping("/{bugId}")
    public ResponseEntity<BugResponse> updateBug(
            @PathVariable String teamId,
            @PathVariable String bugId,
            @RequestBody UpdateBugRequest request) {
        return ResponseEntity.ok(
                bugService.updateBug(teamId, bugId, request));
    }

    @PatchMapping("/{bugId}/status")
    public ResponseEntity<BugResponse> updateBugStatus(
            @PathVariable String teamId,
            @PathVariable String bugId,
            @RequestParam BugStatus status) {
        return ResponseEntity.ok(
                bugService.updateBugStatus(teamId, bugId, status));
    }

    @DeleteMapping("/{bugId}")
    public ResponseEntity<Void> deleteBug(
            @PathVariable String teamId,
            @PathVariable String bugId) {
        bugService.deleteBug(teamId, bugId);
        return ResponseEntity.noContent().build();
    }
}