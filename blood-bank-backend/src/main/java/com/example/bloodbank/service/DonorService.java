package com.example.bloodbank.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.bloodbank.dto.DonorRequest;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.Donor;
import com.example.bloodbank.repository.DonationBatchRepository;
import com.example.bloodbank.repository.DonorRepository;

@Service
public class DonorService {
    private final DonorRepository donorRepository;
    private final DonationBatchRepository donationBatchRepository;

    public DonorService(DonorRepository donorRepository, DonationBatchRepository donationBatchRepository) {
        this.donorRepository = donorRepository;
        this.donationBatchRepository = donationBatchRepository;
    }

    @Transactional(readOnly = true)
    public List<Donor> findAll(BloodGroup bloodGroup) {
        return bloodGroup == null ? donorRepository.findAll() : donorRepository.findByBloodGroup(bloodGroup);
    }

    @Transactional(readOnly = true)
    public Donor findById(Integer id) {
        return donorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found"));
    }

    @Transactional
    public Donor create(DonorRequest request) {
        return donorRepository.save(toDonor(request));
    }

    @Transactional
    public Donor update(Integer id, DonorRequest request) {
        Donor donor = findById(id);
        donor.setName(request.getName());
        donor.setAge(request.getAge());
        donor.setGender(request.getGender());
        donor.setPhone(request.getPhone());
        donor.setBloodGroup(request.getBloodGroup());
        donor.setAddress(request.getAddress());
        return donor;
    }

    @Transactional
    public void delete(Integer id) {
        Donor donor = findById(id);
        if (donationBatchRepository.existsByDonorId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Donors with recorded donations cannot be deleted");
        }
        donorRepository.delete(donor);
    }

    private Donor toDonor(DonorRequest request) {
        return new Donor(request.getName(), request.getAge(), request.getGender(), request.getBloodGroup(),
                request.getPhone(), request.getAddress());
    }
}
