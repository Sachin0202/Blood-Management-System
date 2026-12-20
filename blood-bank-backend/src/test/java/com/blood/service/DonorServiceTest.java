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
import com.blood.entity.BloodGroup;
import com.blood.entity.Donor;
import com.blood.exception.ResourceNotFoundException;
import com.blood.repository.DonorRepository;

@ExtendWith(MockitoExtension.class)
class DonorServiceTest {
    @Mock
    private DonorRepository donorRepository;

    @InjectMocks
    private DonorService donorService;

    @Test
    void updateDonorChangesTheExistingDonor() {
        Donor existingDonor = new Donor(
                "Asha", 28, "Female", BloodGroup.A_POSITIVE, "9876543210", "Pune");
        Donor updatedDonor = new Donor(
                "Asha Patil", 29, "Female", BloodGroup.O_POSITIVE, "9876543211", "Mumbai");
        when(donorRepository.findById(1)).thenReturn(Optional.of(existingDonor));
        when(donorRepository.save(existingDonor)).thenReturn(existingDonor);

        Donor result = donorService.updateDonor(1, updatedDonor);

        assertEquals("Asha Patil", result.getName());
        assertEquals(29, result.getAge());
        assertEquals(BloodGroup.O_POSITIVE, result.getBloodGroup());
        verify(donorRepository).save(existingDonor);
    }

    @Test
    void updateDonorThrowsWhenDonorDoesNotExist() {
        when(donorRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> donorService.updateDonor(99, new Donor(
                        "Asha", 28, "Female", BloodGroup.A_POSITIVE, "9876543210", "Pune")));
    }
}
