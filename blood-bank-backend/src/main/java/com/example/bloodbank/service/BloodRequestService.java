package com.example.bloodbank.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.bloodbank.dto.BloodRequestCreate;
import com.example.bloodbank.entity.BloodRequest;
import com.example.bloodbank.entity.BloodRequestStatus;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.repository.BloodRequestRepository;
import com.example.bloodbank.repository.BloodStockRepository;

@Service
public class BloodRequestService {
    private final BloodRequestRepository bloodRequestRepository;
    private final BloodStockRepository bloodStockRepository;

    public BloodRequestService(BloodRequestRepository bloodRequestRepository, BloodStockRepository bloodStockRepository) {
        this.bloodRequestRepository = bloodRequestRepository;
        this.bloodStockRepository = bloodStockRepository;
    }

    @Transactional(readOnly = true)
    public List<BloodRequest> findAll() {
        return bloodRequestRepository.findAllByOrderByRequestDateDesc();
    }

    @Transactional
    public BloodRequest create(BloodRequestCreate request) {
        return bloodRequestRepository.save(new BloodRequest(request.getPatientName(), request.getHospitalName(),
                request.getBloodGroup(), request.getUnitsRequired()));
    }

    @Transactional
    public BloodRequest decide(Integer id, BloodRequestStatus decision, String rejectionReason) {
        if (decision == BloodRequestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A request cannot be moved back to pending");
        }
        if (decision == BloodRequestStatus.REJECTED && rejectionReason != null && rejectionReason.length() > 255) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason cannot exceed 255 characters");
        }
        BloodRequest request = bloodRequestRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood request not found"));
        if (decision == BloodRequestStatus.APPROVED) {
            if (request.getStatus() != BloodRequestStatus.PENDING) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending requests can be approved");
            }
            request.setStatus(BloodRequestStatus.APPROVED);
            request.setRejectionReason(null);
            return request;
        }
        if (request.getStatus() != BloodRequestStatus.PENDING && request.getStatus() != BloodRequestStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only open requests can be decided");
        }
        if (decision == BloodRequestStatus.FULFILLED) {
            BloodStock stock = bloodStockRepository.findByBloodGroupForUpdate(request.getBloodGroup())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood stock not found"));
            if (stock.getUnitsAvailable() < request.getUnitsRequired()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Insufficient blood stock to fulfill request");
            }
            stock.setUnitsAvailable(stock.getUnitsAvailable() - request.getUnitsRequired());
            request.setRejectionReason(null);
        } else if (decision == BloodRequestStatus.REJECTED) {
            request.setRejectionReason(rejectionReason == null || rejectionReason.isBlank()
                    ? null : rejectionReason.trim());
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported request decision");
        }
        request.setStatus(decision);
        return request;
    }
}
