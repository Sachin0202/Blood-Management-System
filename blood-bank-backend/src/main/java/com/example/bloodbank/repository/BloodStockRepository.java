package com.example.bloodbank.repository;

import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.BloodStock;

public interface BloodStockRepository extends JpaRepository<BloodStock, Integer> {
    Optional<BloodStock> findByBloodGroup(BloodGroup bloodGroup);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select stock from BloodStock stock where stock.bloodGroup = :bloodGroup")
    Optional<BloodStock> findByBloodGroupForUpdate(@Param("bloodGroup") BloodGroup bloodGroup);
}
