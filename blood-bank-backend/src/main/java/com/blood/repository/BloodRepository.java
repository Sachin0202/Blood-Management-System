package com.blood.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.blood.entity.BloodGroup;
import com.blood.entity.BloodStock;

public interface BloodRepository extends JpaRepository<BloodStock, Integer> {
    Optional<BloodStock> findByBloodGroup(BloodGroup bloodGroup);

    boolean existsByBloodGroup(BloodGroup bloodGroup);
}
