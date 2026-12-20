package com.example.bloodbank.controller;

import java.net.URI;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import com.example.bloodbank.dto.BloodRequestCreate;
import com.example.bloodbank.entity.BloodRequest;
import com.example.bloodbank.entity.BloodRequestStatus;
import com.example.bloodbank.service.BloodRequestService;

@RestController
@RequestMapping("/api/blood-requests")
public class BloodRequestController {
    private final BloodRequestService bloodRequestService;

    public BloodRequestController(BloodRequestService bloodRequestService) {
        this.bloodRequestService = bloodRequestService;
    }

    @GetMapping
    public List<BloodRequest> findAll() {
        return bloodRequestService.findAll();
    }

    @PostMapping
    public ResponseEntity<BloodRequest> create(@Valid @RequestBody BloodRequestCreate request) {
        BloodRequest bloodRequest = bloodRequestService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(bloodRequest.getId()).toUri();
        return ResponseEntity.created(location).body(bloodRequest);
    }

    @PatchMapping("/{id}/status")
    public BloodRequest decide(@PathVariable Integer id, @RequestParam BloodRequestStatus status,
                               @RequestParam(required = false) String rejectionReason) {
        return bloodRequestService.decide(id, status, rejectionReason);
    }
}
