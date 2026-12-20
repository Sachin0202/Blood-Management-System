package com.blood.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.blood.dto.StockUpdateRequest;
import com.blood.entity.BloodGroup;
import com.blood.entity.BloodStock;
import com.blood.exception.ResourceNotFoundException;
import com.blood.repository.BloodRepository;

@Service
public class BloodService {
    private final BloodRepository bloodRepository;

    public BloodService(BloodRepository bloodRepository) {
        this.bloodRepository = bloodRepository;
    }

    public List<BloodStock> getAllStock() {
        return bloodRepository.findAll();
    }

    public BloodStock getStockByBloodGroup(BloodGroup bloodGroup) {
        return bloodRepository.findByBloodGroup(bloodGroup)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Blood stock not found for group: " + bloodGroup));
    }

    public BloodStock createStock(BloodStock stock) {
        if (bloodRepository.existsByBloodGroup(stock.getBloodGroup())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Blood stock already exists for group: " + stock.getBloodGroup());
        }
        return bloodRepository.save(stock);
    }

    public BloodStock updateStock(BloodGroup bloodGroup, StockUpdateRequest request) {
        BloodStock stock = getStockByBloodGroup(bloodGroup);
        stock.setUnitsAvailable(request.getUnitsAvailable());
        return bloodRepository.save(stock);
    }

    public void deleteStock(BloodGroup bloodGroup) {
        BloodStock stock = getStockByBloodGroup(bloodGroup);
        bloodRepository.delete(stock);
    }
}
