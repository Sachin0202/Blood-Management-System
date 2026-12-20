package com.example.bloodbank.entity;

import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "donation_batches")
public class DonationBatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "donation_id")
    private Integer id;

    @NotNull
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "donor_id", nullable = false)
    private Donor donor;

    @Min(1)
    @Column(nullable = false)
    private int units;

    @NotNull
    @Column(name = "donated_at", nullable = false)
    private LocalDate donatedAt;

    protected DonationBatch() {
    }

    public DonationBatch(Donor donor, int units, LocalDate donatedAt) {
        this.donor = donor;
        this.units = units;
        this.donatedAt = donatedAt;
    }

    public Integer getId() {
        return id;
    }

    public Donor getDonor() {
        return donor;
    }

    public int getUnits() {
        return units;
    }

    public LocalDate getDonatedAt() {
        return donatedAt;
    }
}
