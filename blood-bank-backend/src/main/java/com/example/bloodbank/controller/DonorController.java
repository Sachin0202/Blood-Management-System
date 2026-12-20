package com.example.bloodbank.controller;

import java.net.URI;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import com.example.bloodbank.dto.DonorRequest;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.Donor;
import com.example.bloodbank.service.DonorService;

@RestController
@RequestMapping("/api/donors")
public class DonorController {
    private final DonorService donorService;

    public DonorController(DonorService donorService) {
        this.donorService = donorService;
    }

    @GetMapping
    public List<Donor> findAll(@RequestParam(required = false) BloodGroup bloodGroup) {
        return donorService.findAll(bloodGroup);
    }

    @GetMapping("/{id}")
    public Donor findById(@PathVariable Integer id) {
        return donorService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Donor> create(@Valid @RequestBody DonorRequest request) {
        Donor donor = donorService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(donor.getId()).toUri();
        return ResponseEntity.created(location).body(donor);
    }

    @PutMapping("/{id}")
    public Donor update(@PathVariable Integer id, @Valid @RequestBody DonorRequest request) {
        return donorService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        donorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
