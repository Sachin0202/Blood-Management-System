package com.example.bloodbank.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.repository.BloodStockRepository;

@Component
public class BloodStockInitializer implements ApplicationRunner {
    private final BloodStockRepository bloodStockRepository;

    public BloodStockInitializer(BloodStockRepository bloodStockRepository) {
        this.bloodStockRepository = bloodStockRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (BloodGroup bloodGroup : BloodGroup.values()) {
            if (!bloodStockRepository.findByBloodGroup(bloodGroup).isPresent()) {
                bloodStockRepository.save(new BloodStock(bloodGroup, 0));
            }
        }
    }
}
