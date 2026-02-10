package com.cdac.service;

import com.cdac.repository.PendingUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class CleanupService {

    @Autowired
    private PendingUserRepository pendingUserRepository;

    @Transactional
    @Scheduled(fixedRate = 300000) // Run every 5 minutes
    public void cleanupExpiredPendingUsers() {
        LocalDateTime expiryTime = LocalDateTime.now().minusMinutes(10);
        pendingUserRepository.findAll().stream()
            .filter(user -> user.getCreatedAt().isBefore(expiryTime))
            .forEach(user -> {
                pendingUserRepository.delete(user);
                System.out.println("Deleted expired pending user: " + user.getEmail());
            });
    }
}
