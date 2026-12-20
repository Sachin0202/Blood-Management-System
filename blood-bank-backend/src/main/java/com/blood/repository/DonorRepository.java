package com.blood.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.blood.entity.BloodGroup;
import com.blood.entity.Donor;

public interface DonorRepository extends JpaRepository<Donor, Integer> {
    List<Donor> findByBloodGroup(BloodGroup bloodGroup);
}
