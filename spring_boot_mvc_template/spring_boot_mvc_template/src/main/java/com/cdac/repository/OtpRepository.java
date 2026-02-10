package com.cdac.repository;

import com.cdac.entity.Otp;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OtpRepository extends JpaRepository<Otp, Long> {
    Optional<Otp> findByEmailAndOtpAndVerifiedFalse(String email, String otp);
    Optional<Otp> findTopByEmailOrderByIdDesc(String email);
}
