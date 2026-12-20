package com.example.bloodbank.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.Donor;

public interface DonorRepository extends JpaRepository<Donor, Integer> {
    List<Donor> findByBloodGroup(BloodGroup bloodGroup);
}
