package com.devhub.devhub_backend.environment;

import com.devhub.devhub_backend.environment.dto.CreateEnvironmentRequest;
import com.devhub.devhub_backend.environment.dto.CreateVariableRequest;
import com.devhub.devhub_backend.environment.dto.EnvironmentResponse;
import com.devhub.devhub_backend.environment.dto.UpdateVariableRequest;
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
public class EnvironmentService {

    private final EnvironmentRepository environmentRepository;
    private final EnvVariableRepository variableRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;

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
            throw new RuntimeException(
                    "Viewers cannot modify environments");
        }
    }

    private void checkManagerAccess(String teamId) {
        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() ->
                        new RuntimeException("Not a team member"));
        if (member.getRole() != TeamRole.PROJECT_MANAGER) {
            throw new RuntimeException(
                    "Only Project Manager can manage environments");
        }
    }

    public List<EnvironmentResponse> getEnvironments(String teamId) {
        checkMemberAccess(teamId);
        return environmentRepository.findByTeamId(teamId)
                .stream()
                .map(env -> mapToResponse(env, false))
                .collect(Collectors.toList());
    }

    public EnvironmentResponse getEnvironment(String teamId,
                                              String envId,
                                              boolean revealSecrets) {
        checkMemberAccess(teamId);
        Environment env = environmentRepository.findById(envId)
                .orElseThrow(() ->
                        new RuntimeException("Environment not found"));

        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() ->
                        new RuntimeException("Not a team member"));

        boolean canReveal = member.getRole() == TeamRole.PROJECT_MANAGER
                || member.getRole() == TeamRole.DEVELOPER;

        return mapToResponse(env, revealSecrets && canReveal);
    }

    public EnvironmentResponse createEnvironment(String teamId,
                                                 CreateEnvironmentRequest request) {
        checkManagerAccess(teamId);
        User currentUser = getCurrentUser();

        Team team = new Team();
        team.setId(teamId);

        Environment env = Environment.builder()
                .name(request.getName())
                .team(team)
                .createdBy(currentUser)
                .build();

        return mapToResponse(environmentRepository.save(env), false);
    }

    public void deleteEnvironment(String teamId, String envId) {
        checkManagerAccess(teamId);
        environmentRepository.deleteById(envId);
    }

    public EnvironmentResponse addVariable(String teamId,
                                           String envId, CreateVariableRequest request) {
        checkEditAccess(teamId);

        if (variableRepository.existsByEnvironmentIdAndKey(
                envId, request.getKey())) {
            throw new RuntimeException(
                    "Variable with this key already exists");
        }

        Environment env = environmentRepository.findById(envId)
                .orElseThrow(() ->
                        new RuntimeException("Environment not found"));

        EnvVariable variable = EnvVariable.builder()
                .key(request.getKey())
                .value(request.getValue())
                .secret(request.isSecret())
                .environment(env)
                .build();

        variableRepository.save(variable);
        return mapToResponse(env, true);
    }

    public EnvironmentResponse updateVariable(String teamId,
                                              String envId, String variableId,
                                              UpdateVariableRequest request) {
        checkEditAccess(teamId);

        EnvVariable variable = variableRepository.findById(variableId)
                .orElseThrow(() ->
                        new RuntimeException("Variable not found"));

        variable.setValue(request.getValue());
        variable.setSecret(request.isSecret());
        variableRepository.save(variable);

        Environment env = environmentRepository.findById(envId)
                .orElseThrow(() ->
                        new RuntimeException("Environment not found"));

        return mapToResponse(env, true);
    }

    public void deleteVariable(String teamId, String variableId) {
        checkEditAccess(teamId);
        variableRepository.deleteById(variableId);
    }

    private EnvironmentResponse mapToResponse(Environment env,
                                              boolean revealSecrets) {
        List<EnvVariable> variables =
                variableRepository.findByEnvironmentId(env.getId());

        List<EnvironmentResponse.VariableDto> variableDtos =
                variables.stream()
                        .map(v -> EnvironmentResponse.VariableDto.builder()
                                .id(v.getId())
                                .key(v.getKey())
                                .value(v.isSecret() && !revealSecrets ?
                                        "••••••••" : v.getValue())
                                .secret(v.isSecret())
                                .createdAt(v.getCreatedAt())
                                .updatedAt(v.getUpdatedAt())
                                .build())
                        .collect(Collectors.toList());

        return EnvironmentResponse.builder()
                .id(env.getId())
                .name(env.getName())
                .teamId(env.getTeam().getId())
                .createdBy(env.getCreatedBy().getName())
                .createdAt(env.getCreatedAt())
                .variables(variableDtos)
                .build();
    }
}