package com.devhub.devhub_backend.environment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnvVariableRepository
        extends JpaRepository<EnvVariable, String> {
    List<EnvVariable> findByEnvironmentId(String environmentId);
    boolean existsByEnvironmentIdAndKey(
            String environmentId, String key);
}