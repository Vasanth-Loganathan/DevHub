package com.devhub.devhub_backend.api.collection;

import com.devhub.devhub_backend.api.collection.dto.CollectionResponse;
import com.devhub.devhub_backend.api.collection.dto.CreateCollectionRequest;
import com.devhub.devhub_backend.api.endpoint.ApiEndpointRepository;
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
public class ApiCollectionService {

    private final ApiCollectionRepository collectionRepository;
    private final ApiEndpointRepository endpointRepository;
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
        teamMemberRepository.findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));
    }

    private void checkEditAccess(String teamId) {
        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));
        if (member.getRole() == TeamRole.VIEWER) {
            throw new RuntimeException("Viewers cannot modify collections");
        }
    }

    public List<CollectionResponse> getCollections(String teamId) {
        checkMemberAccess(teamId);
        return collectionRepository.findByTeamId(teamId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public CollectionResponse createCollection(String teamId,
                                               CreateCollectionRequest request) {
        checkEditAccess(teamId);
        User currentUser = getCurrentUser();

        Team team = new Team();
        team.setId(teamId);

        ApiCollection collection = ApiCollection.builder()
                .name(request.getName())
                .description(request.getDescription())
                .team(team)
                .createdBy(currentUser)
                .build();

        return mapToResponse(collectionRepository.save(collection));
    }

    public CollectionResponse updateCollection(String teamId,
                                               String collectionId, CreateCollectionRequest request) {
        checkEditAccess(teamId);

        ApiCollection collection = collectionRepository
                .findById(collectionId)
                .orElseThrow(() ->
                        new RuntimeException("Collection not found"));

        collection.setName(request.getName());
        collection.setDescription(request.getDescription());

        return mapToResponse(collectionRepository.save(collection));
    }

    public void deleteCollection(String teamId, String collectionId) {
        checkEditAccess(teamId);
        collectionRepository.deleteById(collectionId);
    }

    private CollectionResponse mapToResponse(ApiCollection collection) {
        int endpointCount = endpointRepository
                .findByCollectionId(collection.getId()).size();
        return CollectionResponse.builder()
                .id(collection.getId())
                .name(collection.getName())
                .description(collection.getDescription())
                .teamId(collection.getTeam().getId())
                .createdBy(collection.getCreatedBy().getName())
                .createdAt(collection.getCreatedAt())
                .endpointCount(endpointCount)
                .build();
    }
}