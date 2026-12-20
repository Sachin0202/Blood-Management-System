package com.example.bloodbank.service;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import com.example.bloodbank.dto.BloodRequestCreate;
import com.example.bloodbank.entity.BloodGroup;
import com.example.bloodbank.entity.BloodRequest;
import com.example.bloodbank.entity.BloodRequestStatus;
import com.example.bloodbank.entity.BloodStock;
import com.example.bloodbank.repository.BloodRequestRepository;
import com.example.bloodbank.repository.BloodStockRepository;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class BloodRequestServiceTest {
    private BloodRequestRepository requestRepository;
    private BloodStockRepository stockRepository;
    private BloodRequestService service;

    @BeforeEach
    void setUp() {
        requestRepository = mock(BloodRequestRepository.class);
        stockRepository = mock(BloodStockRepository.class);
        service = new BloodRequestService(requestRepository, stockRepository);
    }

    @Test
    void fulfillmentDeductsStockAndUpdatesRequest() {
        BloodRequest request = request();
        BloodStock stock = new BloodStock(BloodGroup.O_POSITIVE, 5);
        when(requestRepository.findByIdForUpdate(12)).thenReturn(Optional.of(request));
        when(stockRepository.findByBloodGroupForUpdate(BloodGroup.O_POSITIVE)).thenReturn(Optional.of(stock));

        service.decide(12, BloodRequestStatus.FULFILLED, null);

        assertEquals(2, stock.getUnitsAvailable());
        assertEquals(BloodRequestStatus.FULFILLED, request.getStatus());
    }

    @Test
    void approvalDoesNotDeductStockAndAllowsLaterFulfillment() {
        BloodRequest request = request();
        BloodStock stock = new BloodStock(BloodGroup.O_POSITIVE, 5);
        when(requestRepository.findByIdForUpdate(12)).thenReturn(Optional.of(request));
        when(stockRepository.findByBloodGroupForUpdate(BloodGroup.O_POSITIVE)).thenReturn(Optional.of(stock));

        service.decide(12, BloodRequestStatus.APPROVED, null);
        assertEquals(5, stock.getUnitsAvailable());
        assertEquals(BloodRequestStatus.APPROVED, request.getStatus());

        service.decide(12, BloodRequestStatus.FULFILLED, null);
        assertEquals(2, stock.getUnitsAvailable());
        assertEquals(BloodRequestStatus.FULFILLED, request.getStatus());
    }

    @Test
    void fulfillmentWithInsufficientStockLeavesRequestPending() {
        BloodRequest request = request();
        BloodStock stock = new BloodStock(BloodGroup.O_POSITIVE, 2);
        when(requestRepository.findByIdForUpdate(12)).thenReturn(Optional.of(request));
        when(stockRepository.findByBloodGroupForUpdate(BloodGroup.O_POSITIVE)).thenReturn(Optional.of(stock));

        assertThrows(ResponseStatusException.class,
                () -> service.decide(12, BloodRequestStatus.FULFILLED, null));

        assertEquals(2, stock.getUnitsAvailable());
        assertEquals(BloodRequestStatus.PENDING, request.getStatus());
    }

    @Test
    void rejectionStoresOptionalReason() {
        BloodRequest request = request();
        when(requestRepository.findByIdForUpdate(12)).thenReturn(Optional.of(request));

        service.decide(12, BloodRequestStatus.REJECTED, "No stock available");

        assertEquals(BloodRequestStatus.REJECTED, request.getStatus());
        assertEquals("No stock available", request.getRejectionReason());
    }

    @Test
    void requestCreationStartsPending() {
        BloodRequestCreate input = new BloodRequestCreate();
        input.setPatientName("Test");
        input.setHospitalName("City Hospital");
        input.setBloodGroup(BloodGroup.O_POSITIVE);
        input.setUnitsRequired(3);
        when(requestRepository.save(org.mockito.ArgumentMatchers.any(BloodRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BloodRequest created = service.create(input);

        assertEquals(BloodRequestStatus.PENDING, created.getStatus());
        assertEquals("City Hospital", created.getHospitalName());
        verify(requestRepository).save(org.mockito.ArgumentMatchers.any(BloodRequest.class));
    }

    private BloodRequest request() {
        return new BloodRequest("Patient", "City Hospital", BloodGroup.O_POSITIVE, 3);
    }
}
