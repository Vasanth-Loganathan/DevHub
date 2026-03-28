package com.devhub.devhub_backend.api.endpoint;

import com.devhub.devhub_backend.api.collection.ApiCollection;
import com.devhub.devhub_backend.api.collection.ApiCollectionRepository;
import com.devhub.devhub_backend.api.endpoint.dto.CreateEndpointRequest;
import com.devhub.devhub_backend.api.endpoint.dto.EndpointResponse;
import com.devhub.devhub_backend.api.tester.RequestLogRepository;
import com.devhub.devhub_backend.team.TeamMemberRepository;
import com.devhub.devhub_backend.team.TeamRole;
import com.devhub.devhub_backend.user.User;
import com.devhub.devhub_backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApiEndpointService {

    private final ApiEndpointRepository endpointRepository;
    private final ApiCollectionRepository collectionRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;
    private final RequestLogRepository requestLogRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void checkEditAccess(String teamId) {
        User currentUser = getCurrentUser();
        var member = teamMemberRepository
                .findByTeamIdAndUserId(teamId, currentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a team member"));
        if (member.getRole() == TeamRole.VIEWER) {
            throw new RuntimeException("Viewers cannot modify endpoints");
        }
    }

    public List<EndpointResponse> getEndpoints(String collectionId) {
        return endpointRepository.findByCollectionId(collectionId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public EndpointResponse createEndpoint(String collectionId,
                                           String teamId, CreateEndpointRequest request) {
        checkEditAccess(teamId);
        User currentUser = getCurrentUser();

        ApiCollection collection = collectionRepository
                .findById(collectionId)
                .orElseThrow(() ->
                        new RuntimeException("Collection not found"));

        ApiEndpoint endpoint = ApiEndpoint.builder()
                .method(request.getMethod())
                .url(request.getUrl())
                .description(request.getDescription())
                .headers(request.getHeaders())
                .requestBody(request.getRequestBody())
                .expectedResponse(request.getExpectedResponse())
                .collection(collection)
                .createdBy(currentUser)
                .build();

        return mapToResponse(endpointRepository.save(endpoint));
    }

    public EndpointResponse updateEndpoint(String collectionId,
                                           String endpointId, String teamId,
                                           CreateEndpointRequest request) {
        checkEditAccess(teamId);

        ApiEndpoint endpoint = endpointRepository.findById(endpointId)
                .orElseThrow(() ->
                        new RuntimeException("Endpoint not found"));

        endpoint.setMethod(request.getMethod());
        endpoint.setUrl(request.getUrl());
        endpoint.setDescription(request.getDescription());
        endpoint.setHeaders(request.getHeaders());
        endpoint.setRequestBody(request.getRequestBody());
        endpoint.setExpectedResponse(request.getExpectedResponse());

        return mapToResponse(endpointRepository.save(endpoint));
    }

    @Transactional
    public void deleteEndpoint(String teamId, String endpointId) {
        checkEditAccess(teamId);
        requestLogRepository.deleteByEndpointId(endpointId);
        endpointRepository.deleteById(endpointId);
    }

    private EndpointResponse mapToResponse(ApiEndpoint endpoint) {
        return EndpointResponse.builder()
                .id(endpoint.getId())
                .method(endpoint.getMethod())
                .url(endpoint.getUrl())
                .description(endpoint.getDescription())
                .headers(endpoint.getHeaders())
                .requestBody(endpoint.getRequestBody())
                .expectedResponse(endpoint.getExpectedResponse())
                .collectionId(endpoint.getCollection().getId())
                .collectionName(endpoint.getCollection().getName())
                .createdBy(endpoint.getCreatedBy().getName())
                .createdAt(endpoint.getCreatedAt())
                .build();
    }
}