package com.example.bloodbank.repository;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.bloodbank.entity.BloodRequest;

public interface BloodRequestRepository extends JpaRepository<BloodRequest, Integer> {
    List<BloodRequest> findAllByOrderByRequestDateDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select request from BloodRequest request where request.id = :id")
    Optional<BloodRequest> findByIdForUpdate(@Param("id") Integer id);
}
