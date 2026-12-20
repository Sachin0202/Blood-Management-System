package com.example.bloodbank.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class BloodRequestStatusConverter implements AttributeConverter<BloodRequestStatus, String> {
    @Override
    public String convertToDatabaseColumn(BloodRequestStatus status) {
        if (status == null) {
            return null;
        }
        return switch (status) {
            case PENDING -> "Pending";
            case APPROVED -> "Approved";
            case REJECTED -> "Rejected";
            case FULFILLED -> "Fulfilled";
        };
    }

    @Override
    public BloodRequestStatus convertToEntityAttribute(String value) {
        if (value == null) {
            return null;
        }
        return switch (value) {
            case "Pending" -> BloodRequestStatus.PENDING;
            case "Approved" -> BloodRequestStatus.APPROVED;
            case "Rejected" -> BloodRequestStatus.REJECTED;
            case "Fulfilled" -> BloodRequestStatus.FULFILLED;
            default -> throw new IllegalArgumentException("Unknown blood request status in database: " + value);
        };
    }
}
