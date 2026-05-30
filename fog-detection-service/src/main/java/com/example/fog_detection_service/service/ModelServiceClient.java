package com.example.fog_detection_service.service;

import com.example.fog_detection_service.dto.PredictRequest;
import com.example.fog_detection_service.dto.PredictResponse;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Getter
@Service
public class ModelServiceClient {
    private final RestClient restClient;
    public ModelServiceClient() {
        this.restClient = RestClient.builder()
                .baseUrl("http://127.0.0.1:8000")
                .build();
    }
    public PredictResponse getPrediction(float[] rawFeatures)
    {
        List<Float> featureList = new ArrayList<>();
        for (float f : rawFeatures)
        {
            featureList.add(f);
        } try {
            return restClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new PredictRequest(featureList))
                    .retrieve()
                    .body(PredictResponse.class);
    }catch (Exception e)
    {
        System.err.println("Python servisiyle haberleşirken hata: " + e.getMessage());
        PredictResponse fallBack = new PredictResponse();
        fallBack.setPrediction(0);
        fallBack.setProbability(0.0);
        return fallBack;
    }
    }
}
