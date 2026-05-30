package com.example.fog_detection_service.repository;

import com.example.fog_detection_service.entity.GaitSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GaitSessionRepository extends JpaRepository<GaitSession,Long> {
}
