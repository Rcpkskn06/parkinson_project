package com.example.fog_detection_service.service;

import com.example.fog_detection_service.dto.PredictResponse;
import com.example.fog_detection_service.entity.GaitSession;
import com.example.fog_detection_service.repository.GaitSessionRepository;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Getter
public class SlidingWindowService {
    private final ModelServiceClient modelServiceClient;
    private final GaitSessionRepository sessionRepository;

    private final List<float []> dataBuffer = new ArrayList<>();
    private static final int WINDOW_SIZE = 60;
    private static final int STEP_SIZE = 30;

    public synchronized PredictResponse processIncomingData(String patientId,float [] sensorData)
    {
        dataBuffer.add(sensorData);
        if (dataBuffer.size() >= WINDOW_SIZE)
        {
            float[][] windowData = new float[WINDOW_SIZE][9];
            for (int i = 0; i < 9; i++)
            {
                windowData[i] = dataBuffer.get(i);
            }
            float[] extractedFeatures = extractFeaturesFromWindow(windowData);
            PredictResponse response = modelServiceClient.getPrediction(extractedFeatures);

            GaitSession session = new GaitSession();
            session.setId(Long.valueOf(patientId));
            session.setPrediction(response.getPrediction());
            session.setProbability(response.getProbability());
            sessionRepository.save(session);

            for (int i = 0; i < STEP_SIZE; i++)
            {
                dataBuffer.remove(0);
            }
            return response;
        }
        return null;
    }

    private float[] extractFeaturesFromWindow(float[][] window) {
        float[] features = new float[9 * 7];
        int featureIdx = 0;
        for (int col = 0; col < 9; col++)
        {
            float[] signal = new float[WINDOW_SIZE];
            float sum = 0;
            float min = Float.MAX_VALUE;
            float max = -Float.MAX_VALUE;

            for (int row = 0; row < WINDOW_SIZE; row++)
            {
                signal[row] = window[row][col];
                sum += signal[row];
                if (min < signal[row])
                {
                    min = signal[row];
                }
                if (max > signal[row])
                {
                    max = signal[row];
                }
            }

            float mean = sum / WINDOW_SIZE;
            float varianceSum = 0;
            for (float v : signal)
            {
                varianceSum += Math.pow(v - mean, 2);
            }
            float variance = varianceSum / WINDOW_SIZE;
            float stdDev = (float) Math.sqrt(variance);

            float skewnessSum = 0;
            float kurtosisSum = 0;

            for (float v : signal)
            {
                skewnessSum += Math.pow((v - mean) / (stdDev + 1e-6), 3);
                kurtosisSum += Math.pow((v - mean) / (stdDev + 1e-6), 4);
            }
            float skewness = skewnessSum / WINDOW_SIZE;
            float kurtosis = (kurtosisSum / WINDOW_SIZE) - 3;

            features[featureIdx++] = mean;
            features[featureIdx++] = stdDev;
            features[featureIdx++] = variance;
            features[featureIdx++] = min;
            features[featureIdx++] = max;
            features[featureIdx++] = skewness;
            features[featureIdx++] = kurtosis;
        }
        return features;
    }
}
