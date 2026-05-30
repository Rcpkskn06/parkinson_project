package com.example.fog_detection_service.controller;

import com.example.fog_detection_service.dto.PredictResponse;
import com.example.fog_detection_service.service.SlidingWindowService;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/gait")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Getter
public class GaitController {
    private final SlidingWindowService slidingWindowService;

    @PostMapping("/stream")
    public ResponseEntity<?> receiveSensorStream(String patientId,float[] sensorData)
    {
        if (sensorData.length != 9)
        {
            return ResponseEntity.badRequest().body("HATA: Eksik veri! Tam olarak 9 adet ivmeölçer eksen verisi yollamalısınız.");
        }
        PredictResponse response = slidingWindowService.processIncomingData(patientId, sensorData);

        if (response != null)
        {
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.accepted().body("Veri tampona alındı, pencere dolması bekleniyor...");
    }
}

