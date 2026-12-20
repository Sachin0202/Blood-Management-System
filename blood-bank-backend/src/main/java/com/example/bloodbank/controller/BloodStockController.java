package com.example.bloodbank.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.bloodbank.dto.StockUpdateRequest;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.service.BloodStockService;

@RestController
@RequestMapping("/api/blood-stock")
public class BloodStockController {
    private final BloodStockService bloodStockService;

    public BloodStockController(BloodStockService bloodStockService) {
        this.bloodStockService = bloodStockService;
    }

    @GetMapping
    public List<BloodStock> findAll() {
        return bloodStockService.findAll();
    }

    @GetMapping("/{bloodGroup}")
    public BloodStock findByGroup(@PathVariable BloodGroup bloodGroup) {
        return bloodStockService.findByGroup(bloodGroup);
    }

    @PutMapping("/{bloodGroup}")
    public BloodStock setUnits(@PathVariable BloodGroup bloodGroup,
                               @Valid @RequestBody StockUpdateRequest request) {
        return bloodStockService.setUnits(bloodGroup, request.getUnitsAvailable());
    }
}
