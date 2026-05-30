package com.example.fog_detection_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@ComponentScan(basePackages = {"com.example.fog_detection_service"})
@EntityScan(basePackages = {"com.example.fog_detection_service"})
@EnableJpaRepositories(basePackages = {"com.example.fog_detection_service"})
public class FogDetectionServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(FogDetectionServiceApplication.class, args);
	}

}

