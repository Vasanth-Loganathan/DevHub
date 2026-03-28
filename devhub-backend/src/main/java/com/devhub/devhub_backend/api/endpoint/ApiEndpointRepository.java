package com.devhub.devhub_backend.api.endpoint;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApiEndpointRepository
        extends JpaRepository<ApiEndpoint, String> {
    List<ApiEndpoint> findByCollectionId(String collectionId);
}