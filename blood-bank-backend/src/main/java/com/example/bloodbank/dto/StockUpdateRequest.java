package com.example.bloodbank.dto;

import jakarta.validation.constraints.Min;

public class StockUpdateRequest {
    @Min(0)
    private int unitsAvailable;

    public int getUnitsAvailable() {
        return unitsAvailable;
    }

    public void setUnitsAvailable(int unitsAvailable) {
        this.unitsAvailable = unitsAvailable;
    }
}
