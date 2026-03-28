package com.devhub.devhub_backend.bug;

import com.devhub.devhub_backend.api.endpoint.ApiEndpoint;
import com.devhub.devhub_backend.api.endpoint.ApiEndpointRepository;
import com.devhub.devhub_backend.bug.dto.BugResponse;
import com.devhub.devhub_backend.bug.dto.CreateBugRequest;
import com.devhub.devhub_backend.bug.dto.UpdateBugRequest;
import com.devhub.devhub_backend.team.Team;
import com.devhub.devhub_backend.team.TeamMemberRepository;
import com.devhub.devhub_backend.team.TeamRole;
import com.devhub.devhub_backend.user.User;
import com.devhub.devhub_backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BugService {

    private final BugRepository bugRepository;
    private final UserRepository userRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final ApiEndpointRepository endpointRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void checkMemberAccess(String teamId) {
        User currentUser = getCurrentUser();
        teamMemberRepository.findByTeamIdAndUserId(
                        teamId, currentUser.getId())
                .orElseThrow(() ->
                        new RuntimeException("Not a team member"));
    }

    private void checkEditAccess(String teamId) {
        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() ->
                        new RuntimeException("Not a team member"));
        if (member.getRole() == TeamRole.VIEWER) {
            throw new RuntimeException("Viewers cannot modify bugs");
        }
    }

    public List<BugResponse> getBugs(String teamId,
                                     BugStatus status,
                                     BugSeverity severity) {
        checkMemberAccess(teamId);

        List<Bug> bugs;
        if (status != null) {
            bugs = bugRepository.findByTeamIdAndStatus(teamId, status);
        } else if (severity != null) {
            bugs = bugRepository.findByTeamIdAndSeverity(
                    teamId, severity);
        } else {
            bugs = bugRepository.findByTeamId(teamId);
        }

        return bugs.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BugResponse createBug(String teamId,
                                 CreateBugRequest request) {
        checkEditAccess(teamId);
        User currentUser = getCurrentUser();

        Team team = new Team();
        team.setId(teamId);

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElse(null);
        }

        ApiEndpoint endpoint = null;
        if (request.getLinkedEndpointId() != null) {
            endpoint = endpointRepository
                    .findById(request.getLinkedEndpointId())
                    .orElse(null);
        }

        Bug bug = Bug.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .severity(request.getSeverity())
                .status(BugStatus.OPEN)
                .team(team)
                .assignee(assignee)
                .createdBy(currentUser)
                .linkedEndpoint(endpoint)
                .build();

        return mapToResponse(bugRepository.save(bug));
    }

    public BugResponse updateBug(String teamId,
                                 String bugId,
                                 UpdateBugRequest request) {
        checkEditAccess(teamId);

        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new RuntimeException("Bug not found"));

        if (request.getTitle() != null) {
            bug.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            bug.setDescription(request.getDescription());
        }
        if (request.getSeverity() != null) {
            bug.setSeverity(request.getSeverity());
        }
        if (request.getAssigneeId() != null) {
            User assignee = userRepository
                    .findById(request.getAssigneeId())
                    .orElse(null);
            bug.setAssignee(assignee);
        }
        if (request.getLinkedEndpointId() != null) {
            ApiEndpoint endpoint = endpointRepository
                    .findById(request.getLinkedEndpointId())
                    .orElse(null);
            bug.setLinkedEndpoint(endpoint);
        }

        return mapToResponse(bugRepository.save(bug));
    }

    public BugResponse updateBugStatus(String teamId,
                                       String bugId,
                                       BugStatus newStatus) {
        checkEditAccess(teamId);

        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new RuntimeException("Bug not found"));

        bug.setStatus(newStatus);
        return mapToResponse(bugRepository.save(bug));
    }

    public void deleteBug(String teamId, String bugId) {
        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() ->
                        new RuntimeException("Not a team member"));
        if (member.getRole() != TeamRole.PROJECT_MANAGER) {
            throw new RuntimeException(
                    "Only Project Manager can delete bugs");
        }
        bugRepository.deleteById(bugId);
    }

    private BugResponse mapToResponse(Bug bug) {
        return BugResponse.builder()
                .id(bug.getId())
                .title(bug.getTitle())
                .description(bug.getDescription())
                .severity(bug.getSeverity())
                .status(bug.getStatus())
                .teamId(bug.getTeam().getId())
                .assigneeId(bug.getAssignee() != null ?
                        bug.getAssignee().getId() : null)
                .assigneeName(bug.getAssignee() != null ?
                        bug.getAssignee().getName() : null)
                .createdById(bug.getCreatedBy().getId())
                .createdByName(bug.getCreatedBy().getName())
                .linkedEndpointId(bug.getLinkedEndpoint() != null ?
                        bug.getLinkedEndpoint().getId() : null)
                .linkedEndpointUrl(bug.getLinkedEndpoint() != null ?
                        bug.getLinkedEndpoint().getUrl() : null)
                .linkedEndpointMethod(bug.getLinkedEndpoint() != null ?
                        bug.getLinkedEndpoint().getMethod().name() : null)
                .createdAt(bug.getCreatedAt())
                .updatedAt(bug.getUpdatedAt())
                .build();
    }
}