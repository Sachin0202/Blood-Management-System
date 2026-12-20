package com.blood.controller;

import java.net.URI;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import com.blood.dto.StockUpdateRequest;
import com.blood.entity.BloodGroup;
import com.blood.entity.BloodStock;
import com.blood.service.BloodService;

@RestController
@RequestMapping("/api/blood-stock")
public class BloodController {
    private final BloodService bloodService;

    public BloodController(BloodService bloodService) {
        this.bloodService = bloodService;
    }

    @GetMapping
    public List<BloodStock> getAllStock() {
        return bloodService.getAllStock();
    }

    @GetMapping("/{bloodGroup}")
    public BloodStock getStockByBloodGroup(@PathVariable BloodGroup bloodGroup) {
        return bloodService.getStockByBloodGroup(bloodGroup);
    }

    @PostMapping
    public ResponseEntity<BloodStock> createStock(@Valid @RequestBody BloodStock stock) {
        BloodStock createdStock = bloodService.createStock(stock);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{bloodGroup}")
                .buildAndExpand(createdStock.getBloodGroup())
                .toUri();
        return ResponseEntity.created(location).body(createdStock);
    }

    @PutMapping("/{bloodGroup}")
    public BloodStock updateStock(@PathVariable BloodGroup bloodGroup,
                                  @Valid @RequestBody StockUpdateRequest request) {
        return bloodService.updateStock(bloodGroup, request);
    }

    @DeleteMapping("/{bloodGroup}")
    public ResponseEntity<Void> deleteStock(@PathVariable BloodGroup bloodGroup) {
        bloodService.deleteStock(bloodGroup);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
