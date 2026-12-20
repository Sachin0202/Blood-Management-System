package com.blood.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.blood.entity.BloodGroup;
import com.blood.entity.Donor;
import com.blood.exception.ResourceNotFoundException;
import com.blood.repository.DonorRepository;

@Service
public class DonorService {
    private final DonorRepository donorRepository;

    public DonorService(DonorRepository donorRepository) {
        this.donorRepository = donorRepository;
    }

    public List<Donor> getAllDonors(BloodGroup bloodGroup) {
        if (bloodGroup == null) {
            return donorRepository.findAll();
        }
        return donorRepository.findByBloodGroup(bloodGroup);
    }

    public Donor getDonorById(Integer id) {
        return donorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donor not found with id: " + id));
    }

    public Donor createDonor(Donor donor) {
        return donorRepository.save(donor);
    }

    public Donor updateDonor(Integer id, Donor updatedDonor) {
        Donor donor = getDonorById(id);
        donor.setName(updatedDonor.getName());
        donor.setAge(updatedDonor.getAge());
        donor.setGender(updatedDonor.getGender());
        donor.setBloodGroup(updatedDonor.getBloodGroup());
        donor.setPhone(updatedDonor.getPhone());
        donor.setAddress(updatedDonor.getAddress());
        donor.setLastDonationDate(updatedDonor.getLastDonationDate());
        return donorRepository.save(donor);
    }

    public void deleteDonor(Integer id) {
        Donor donor = getDonorById(id);
        donorRepository.delete(donor);
    }
}
