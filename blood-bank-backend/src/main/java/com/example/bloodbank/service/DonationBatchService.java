package com.example.bloodbank.service;

import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.bloodbank.dto.DonationRequest;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.entity.DonationBatch;
import com.example.bloodbank.entity.Donor;
import com.example.bloodbank.repository.BloodStockRepository;
import com.example.bloodbank.repository.DonationBatchRepository;
import com.example.bloodbank.repository.DonorRepository;

@Service
public class DonationBatchService {
    private final DonationBatchRepository donationBatchRepository;
    private final DonorRepository donorRepository;
    private final BloodStockRepository bloodStockRepository;

    public DonationBatchService(DonationBatchRepository donationBatchRepository, DonorRepository donorRepository,
                                BloodStockRepository bloodStockRepository) {
        this.donationBatchRepository = donationBatchRepository;
        this.donorRepository = donorRepository;
        this.bloodStockRepository = bloodStockRepository;
    }

    @Transactional(readOnly = true)
    public List<DonationBatch> findAll() {
        return donationBatchRepository.findAllByOrderByDonatedAtDesc();
    }

    @Transactional
    public DonationBatch record(DonationRequest request) {
        Donor donor = donorRepository.findById(request.getDonorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found"));
        LocalDate donationDate = request.getDonatedAt();
        BloodStock stock = bloodStockRepository.findByBloodGroupForUpdate(donor.getBloodGroup())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood stock not found"));
        stock.setUnitsAvailable(Math.addExact(stock.getUnitsAvailable(), request.getUnits()));
        if (donor.getLastDonationDate() == null || donationDate.isAfter(donor.getLastDonationDate())) {
            donor.setLastDonationDate(donationDate);
        }
        return donationBatchRepository.save(new DonationBatch(donor, request.getUnits(), donationDate));
    }
}
