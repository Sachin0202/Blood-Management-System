package com.example.bloodbank.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

public class DonationRequest {
    @NotNull
    private Integer donorId;

    @Min(1)
    private int units;

    @NotNull
    @PastOrPresent
    private LocalDate donatedAt;

    public Integer getDonorId() {
        return donorId;
    }

    public void setDonorId(Integer donorId) {
        this.donorId = donorId;
    }

    public int getUnits() {
        return units;
    }

    public void setUnits(int units) {
        this.units = units;
    }

    public LocalDate getDonatedAt() {
        return donatedAt;
    }

    public void setDonatedAt(LocalDate donatedAt) {
        this.donatedAt = donatedAt;
    }
}
