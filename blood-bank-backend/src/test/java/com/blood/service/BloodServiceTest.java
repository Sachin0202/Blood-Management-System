package com.blood.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.blood.dto.StockUpdateRequest;
import com.blood.entity.BloodGroup;
import com.blood.entity.BloodStock;
import com.blood.exception.ResourceNotFoundException;
import com.blood.repository.BloodRepository;

@ExtendWith(MockitoExtension.class)
class BloodServiceTest {
    @Mock
    private BloodRepository bloodRepository;

    @InjectMocks
    private BloodService bloodService;

    @Test
    void updateStockChangesTheNumberOfAvailableUnits() {
        BloodStock existingStock = new BloodStock(BloodGroup.O_POSITIVE, 4);
        StockUpdateRequest request = new StockUpdateRequest();
        request.setUnitsAvailable(8);
        when(bloodRepository.findByBloodGroup(BloodGroup.O_POSITIVE))
                .thenReturn(Optional.of(existingStock));
        when(bloodRepository.save(existingStock)).thenReturn(existingStock);

        BloodStock result = bloodService.updateStock(BloodGroup.O_POSITIVE, request);

        assertEquals(8, result.getUnitsAvailable());
        verify(bloodRepository).save(existingStock);
    }

    @Test
    void updateStockThrowsWhenBloodGroupDoesNotExist() {
        when(bloodRepository.findByBloodGroup(BloodGroup.O_POSITIVE)).thenReturn(Optional.empty());
        StockUpdateRequest request = new StockUpdateRequest();
        request.setUnitsAvailable(8);

        assertThrows(ResourceNotFoundException.class,
                () -> bloodService.updateStock(BloodGroup.O_POSITIVE, request));
    }
}
