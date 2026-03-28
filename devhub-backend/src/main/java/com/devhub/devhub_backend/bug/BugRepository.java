package com.devhub.devhub_backend.bug;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BugRepository extends JpaRepository<Bug, String> {
    List<Bug> findByTeamId(String teamId);
    List<Bug> findByTeamIdAndStatus(String teamId, BugStatus status);
    List<Bug> findByTeamIdAndSeverity(String teamId, BugSeverity severity);
    List<Bug> findByAssigneeId(String assigneeId);
    long countByTeamIdAndStatus(String teamId, BugStatus status);
}