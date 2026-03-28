package com.devhub.devhub_backend.team;

import com.devhub.devhub_backend.team.dto.CreateTeamRequest;
import com.devhub.devhub_backend.team.dto.InviteMemberRequest;
import com.devhub.devhub_backend.team.dto.TeamResponse;
import com.devhub.devhub_backend.user.User;
import com.devhub.devhub_backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public TeamResponse createTeam(CreateTeamRequest request) {
        User currentUser = getCurrentUser();

        Team team = Team.builder()
                .name(request.getName())
                .description(request.getDescription())
                .createdBy(currentUser)
                .build();

        teamRepository.save(team);

        TeamMember member = TeamMember.builder()
                .team(team)
                .user(currentUser)
                .role(TeamRole.PROJECT_MANAGER)
                .build();

        teamMemberRepository.save(member);

        return mapToResponse(team);
    }

    public List<TeamResponse> getMyTeams() {
        User currentUser = getCurrentUser();
        List<TeamMember> memberships =
                teamMemberRepository.findByUserId(currentUser.getId());
        return memberships.stream()
                .map(m -> mapToResponse(m.getTeam()))
                .collect(Collectors.toList());
    }

    public TeamResponse getTeam(String teamId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        return mapToResponse(team);
    }

    public TeamResponse inviteMember(String teamId,
                                     InviteMemberRequest request) {
        User currentUser = getCurrentUser();

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));

        TeamMember currentMember = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));

        if (currentMember.getRole() != TeamRole.PROJECT_MANAGER) {
            throw new RuntimeException("Only Project Manager can invite members");
        }

        User invitedUser = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException(
                        "No user found with email: " + request.getEmail()));

        if (teamMemberRepository.existsByTeamIdAndUserId(
                teamId, invitedUser.getId())) {
            throw new RuntimeException("User is already a team member");
        }

        TeamMember newMember = TeamMember.builder()
                .team(team)
                .user(invitedUser)
                .role(request.getRole())
                .build();

        teamMemberRepository.save(newMember);

        return mapToResponse(team);
    }

    public void removeMember(String teamId, String userId) {
        User currentUser = getCurrentUser();

        TeamMember currentMember = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));

        if (currentMember.getRole() != TeamRole.PROJECT_MANAGER) {
            throw new RuntimeException("Only Project Manager can remove members");
        }

        TeamMember memberToRemove = teamMemberRepository
                .findByTeamIdAndUserId(teamId, userId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        teamMemberRepository.delete(memberToRemove);
    }

    public TeamResponse updateMemberRole(String teamId,
                                         String userId,
                                         TeamRole newRole) {
        User currentUser = getCurrentUser();

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));

        TeamMember currentMember = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));

        if (currentMember.getRole() != TeamRole.PROJECT_MANAGER) {
            throw new RuntimeException("Only Project Manager can change roles");
        }

        TeamMember memberToUpdate = teamMemberRepository
                .findByTeamIdAndUserId(teamId, userId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        memberToUpdate.setRole(newRole);
        teamMemberRepository.save(memberToUpdate);

        return mapToResponse(team);
    }

    private TeamResponse mapToResponse(Team team) {
        List<TeamMember> members =
                teamMemberRepository.findByTeamId(team.getId());

        List<TeamResponse.MemberDto> memberDtos = members.stream()
                .map(m -> TeamResponse.MemberDto.builder()
                        .id(m.getUser().getId())
                        .name(m.getUser().getName())
                        .email(m.getUser().getEmail())
                        .role(m.getRole())
                        .joinedAt(m.getJoinedAt())
                        .build())
                .collect(Collectors.toList());

        return TeamResponse.builder()
                .id(team.getId())
                .name(team.getName())
                .description(team.getDescription())
                .createdBy(team.getCreatedBy().getName())
                .createdAt(team.getCreatedAt())
                .members(memberDtos)
                .build();
    }
}