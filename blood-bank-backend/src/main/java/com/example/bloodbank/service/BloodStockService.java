package com.example.bloodbank.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.repository.BloodStockRepository;

@Service
public class BloodStockService {
    private final BloodStockRepository bloodStockRepository;

    public BloodStockService(BloodStockRepository bloodStockRepository) {
        this.bloodStockRepository = bloodStockRepository;
    }

    @Transactional(readOnly = true)
    public List<BloodStock> findAll() {
        return bloodStockRepository.findAll();
    }

    @Transactional(readOnly = true)
    public BloodStock findByGroup(BloodGroup bloodGroup) {
        return bloodStockRepository.findByBloodGroup(bloodGroup)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood stock not found"));
    }

    @Transactional
    public BloodStock setUnits(BloodGroup bloodGroup, int units) {
        if (units < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Units cannot be negative");
        }
        BloodStock stock = bloodStockRepository.findByBloodGroupForUpdate(bloodGroup)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood stock not found"));
        stock.setUnitsAvailable(units);
        return stock;
    }
}
