package com.example.bloodbank.entity;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class DatabaseValueConverterTest {
    private final BloodGroupConverter bloodGroupConverter = new BloodGroupConverter();
    private final BloodRequestStatusConverter statusConverter = new BloodRequestStatusConverter();

    @Test
    void bloodGroupsRoundTripToScreenshotDatabaseCodes() {
        assertEquals("A+", bloodGroupConverter.convertToDatabaseColumn(BloodGroup.A_POSITIVE));
        assertEquals("AB-", bloodGroupConverter.convertToDatabaseColumn(BloodGroup.AB_NEGATIVE));

        for (BloodGroup bloodGroup : BloodGroup.values()) {
            assertEquals(bloodGroup,
                    bloodGroupConverter.convertToEntityAttribute(bloodGroupConverter.convertToDatabaseColumn(bloodGroup)));
        }
    }

    @Test
    void requestStatusesRoundTripToScreenshotDatabaseValues() {
        assertEquals("Approved", statusConverter.convertToDatabaseColumn(BloodRequestStatus.APPROVED));

        for (BloodRequestStatus status : BloodRequestStatus.values()) {
            assertEquals(status,
                    statusConverter.convertToEntityAttribute(statusConverter.convertToDatabaseColumn(status)));
        }
    }

    @Test
    void invalidDatabaseValuesFailExplicitly() {
        assertThrows(IllegalArgumentException.class,
                () -> bloodGroupConverter.convertToEntityAttribute("C+"));
        assertThrows(IllegalArgumentException.class,
                () -> statusConverter.convertToEntityAttribute("Unknown"));
    }
}
