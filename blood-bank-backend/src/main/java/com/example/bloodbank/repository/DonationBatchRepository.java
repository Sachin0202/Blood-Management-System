package com.example.bloodbank.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.bloodbank.entity.DonationBatch;

public interface DonationBatchRepository extends JpaRepository<DonationBatch, Integer> {
    List<DonationBatch> findAllByOrderByDonatedAtDesc();

    boolean existsByDonorId(Integer donorId);
}
