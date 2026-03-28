package com.devhub.devhub_backend.environment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnvironmentRepository
        extends JpaRepository<Environment, String> {
    List<Environment> findByTeamId(String teamId);
}