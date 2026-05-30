package com.example.fog_detection_service.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "gaitSession")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GaitSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patientId")
    private String patientId;

    @Column(nullable = false)
    private int prediction;

    @Column(name = "probability")
    private Double probability;

    @Column(name = "timeStamp")
    private LocalDateTime timeStamp;

    @PrePersist
    protected void onCreate()
    {
        this.timeStamp = LocalDateTime.now();
    }
}
