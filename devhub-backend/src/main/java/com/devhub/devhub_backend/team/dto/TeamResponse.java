package com.devhub.devhub_backend.team.dto;

import com.devhub.devhub_backend.team.TeamRole;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class TeamResponse {
    private String id;
    private String name;
    private String description;
    private String createdBy;
    private LocalDateTime createdAt;
    private List<MemberDto> members;

    @Data
    @Builder
    public static class MemberDto {
        private String id;
        private String name;
        private String email;
        private TeamRole role;
        private LocalDateTime joinedAt;
    }
}