package com.example.bloodbank.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "blood_request")
public class BloodRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "request_id")
    private Integer id;

    @NotBlank
    @Size(max = 100)
    @Column(name = "patient_name", nullable = false, length = 100)
    private String patientName;

    @NotBlank
    @Size(max = 150)
    @Column(name = "hospital_name", nullable = false, length = 150)
    private String hospitalName;

    @NotNull
    @Convert(converter = BloodGroupConverter.class)
    @Column(name = "blood_group", nullable = false, length = 5)
    private BloodGroup bloodGroup;

    @Min(1)
    @Column(name = "units_required", nullable = false)
    private int unitsRequired;

    @Convert(converter = BloodRequestStatusConverter.class)
    @Column(name = "request_status", nullable = false, length = 16)
    private BloodRequestStatus status = BloodRequestStatus.PENDING;

    @NotNull
    @Column(name = "request_date", nullable = false)
    private LocalDateTime requestDate;

    @Size(max = 255)
    @Column(name = "rejection_reason", length = 255)
    private String rejectionReason;

    protected BloodRequest() {
    }

    public BloodRequest(String patientName, String hospitalName, BloodGroup bloodGroup, int unitsRequired) {
        this.patientName = patientName;
        this.hospitalName = hospitalName;
        this.bloodGroup = bloodGroup;
        this.unitsRequired = unitsRequired;
    }

    @PrePersist
    public void setRequestDate() {
        if (requestDate == null) {
            requestDate = LocalDateTime.now();
        }
    }

    public Integer getId() {
        return id;
    }

    public String getPatientName() {
        return patientName;
    }

    public String getHospitalName() {
        return hospitalName;
    }

    public BloodGroup getBloodGroup() {
        return bloodGroup;
    }

    public int getUnitsRequired() {
        return unitsRequired;
    }

    public BloodRequestStatus getStatus() {
        return status;
    }

    public void setStatus(BloodRequestStatus status) {
        this.status = status;
    }

    public LocalDateTime getRequestDate() {
        return requestDate;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }
}
