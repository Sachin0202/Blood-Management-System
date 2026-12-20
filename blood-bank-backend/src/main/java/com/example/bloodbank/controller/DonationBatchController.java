package com.example.bloodbank.controller;

import java.net.URI;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import com.example.bloodbank.dto.DonationRequest;
import com.example.bloodbank.entity.DonationBatch;
import com.example.bloodbank.service.DonationBatchService;

@RestController
@RequestMapping("/api/donations")
public class DonationBatchController {
    private final DonationBatchService donationBatchService;

    public DonationBatchController(DonationBatchService donationBatchService) {
        this.donationBatchService = donationBatchService;
    }

    @GetMapping
    public List<DonationBatch> findAll() {
        return donationBatchService.findAll();
    }

    @PostMapping
    public ResponseEntity<DonationBatch> record(@Valid @RequestBody DonationRequest request) {
        DonationBatch batch = donationBatchService.record(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(batch.getId()).toUri();
        return ResponseEntity.created(location).body(batch);
    }
}
