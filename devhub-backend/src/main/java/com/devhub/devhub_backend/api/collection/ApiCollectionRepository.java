package com.devhub.devhub_backend.api.collection;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApiCollectionRepository
        extends JpaRepository<ApiCollection, String> {
    List<ApiCollection> findByTeamId(String teamId);
}