package com.cdac.service;

import com.cdac.entity.Otp;
import com.cdac.entity.User;
import com.cdac.repository.OtpRepository;
import com.cdac.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Random;

@Service
public class OtpService {

    @Autowired
    private OtpRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private com.cdac.repository.PendingUserRepository pendingUserRepository;

    @Value("${otp.expiry.minutes:5}")
    private int otpExpiryMinutes;

    public void generateAndSendOtp(String email) {
        String otp = String.format("%06d", new Random().nextInt(999999));
        
        Otp otpEntity = new Otp();
        otpEntity.setEmail(email);
        otpEntity.setOtp(otp);
        otpEntity.setExpiryTime(LocalDateTime.now().plusMinutes(otpExpiryMinutes));
        otpRepository.save(otpEntity);
        
        emailService.sendOtpEmail(email, otp);
    }

    public boolean verifyOtp(String email, String otp) {
        Otp otpEntity = otpRepository.findByEmailAndOtpAndVerifiedFalse(email, otp)
            .orElseThrow(() -> new RuntimeException("Invalid OTP"));
        
        if (otpEntity.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }
        
        otpEntity.setVerified(true);
        otpRepository.save(otpEntity);
        
        // Move from PendingUser to User
        com.cdac.entity.PendingUser pendingUser = pendingUserRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Pending user not found"));
        
        User user = new User();
        user.setName(pendingUser.getName());
        user.setEmail(pendingUser.getEmail());
        user.setPassword(pendingUser.getPassword());
        user.setPhone(pendingUser.getPhone());
        user.setAddress(pendingUser.getAddress());
        user.setRole(pendingUser.getRole());
        user.setEmailVerified(true);
        userRepository.save(user);
        
        // Delete pending user
        pendingUserRepository.delete(pendingUser);
        
        return true;
    }
}
