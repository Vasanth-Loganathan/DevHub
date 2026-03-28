package com.devhub.devhub_backend.api.collection;

import com.devhub.devhub_backend.api.collection.dto.CollectionResponse;
import com.devhub.devhub_backend.api.collection.dto.CreateCollectionRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams/{teamId}/collections")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ApiCollectionController {

    private final ApiCollectionService collectionService;

    @GetMapping
    public ResponseEntity<List<CollectionResponse>> getCollections(
            @PathVariable String teamId) {
        return ResponseEntity.ok(
                collectionService.getCollections(teamId));
    }

    @PostMapping
    public ResponseEntity<CollectionResponse> createCollection(
            @PathVariable String teamId,
            @Valid @RequestBody CreateCollectionRequest request) {
        return ResponseEntity.ok(
                collectionService.createCollection(teamId, request));
    }

    @PutMapping("/{collectionId}")
    public ResponseEntity<CollectionResponse> updateCollection(
            @PathVariable String teamId,
            @PathVariable String collectionId,
            @Valid @RequestBody CreateCollectionRequest request) {
        return ResponseEntity.ok(collectionService.updateCollection(
                teamId, collectionId, request));
    }

    @DeleteMapping("/{collectionId}")
    public ResponseEntity<Void> deleteCollection(
            @PathVariable String teamId,
            @PathVariable String collectionId) {
        collectionService.deleteCollection(teamId, collectionId);
        return ResponseEntity.noContent().build();
    }
}