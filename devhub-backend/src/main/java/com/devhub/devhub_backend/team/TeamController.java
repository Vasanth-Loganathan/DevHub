package com.devhub.devhub_backend.team;

import com.devhub.devhub_backend.team.dto.CreateTeamRequest;
import com.devhub.devhub_backend.team.dto.InviteMemberRequest;
import com.devhub.devhub_backend.team.dto.TeamResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TeamController {

    private final TeamService teamService;

    @PostMapping
    public ResponseEntity<TeamResponse> createTeam(
            @Valid @RequestBody CreateTeamRequest request) {
        return ResponseEntity.ok(teamService.createTeam(request));
    }

    @GetMapping("/my-teams")
    public ResponseEntity<List<TeamResponse>> getMyTeams() {
        return ResponseEntity.ok(teamService.getMyTeams());
    }

    @GetMapping("/{teamId}")
    public ResponseEntity<TeamResponse> getTeam(
            @PathVariable String teamId) {
        return ResponseEntity.ok(teamService.getTeam(teamId));
    }

    @PostMapping("/{teamId}/invite")
    public ResponseEntity<TeamResponse> inviteMember(
            @PathVariable String teamId,
            @Valid @RequestBody InviteMemberRequest request) {
        return ResponseEntity.ok(teamService.inviteMember(teamId, request));
    }

    @DeleteMapping("/{teamId}/members/{userId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable String teamId,
            @PathVariable String userId) {
        teamService.removeMember(teamId, userId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{teamId}/members/{userId}/role")
    public ResponseEntity<TeamResponse> updateMemberRole(
            @PathVariable String teamId,
            @PathVariable String userId,
            @RequestParam TeamRole role) {
        return ResponseEntity.ok(
                teamService.updateMemberRole(teamId, userId, role));
    }
}