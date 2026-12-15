
package com.project.PiggyBank.Service;

import java.util.Date;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.project.PiggyBank.Dto.ForgotPasswordRequest;
import com.project.PiggyBank.Dto.LoginRequest;
import com.project.PiggyBank.Dto.ResetPasswordRequest;
import com.project.PiggyBank.Entity.User;
import com.project.PiggyBank.Repository.Repository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final Repository userRepository;
    private final PasswordEncoder passwordEncoder;

    // REGISTER
    public User registerUser(User user) {

        if (user.getName() == null || user.getName().isBlank()) {
            throw new RuntimeException("Full name is required");
        }
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }
        if (user.getNumber() == null || user.getNumber().isBlank()) {
            throw new RuntimeException("Mobile number is required");
        }
        if (user.getPassword() == null || user.getPassword().length() < 8) {
            throw new RuntimeException("Password must contain at least 8 characters");
        }

        String normalizedEmail = user.getEmail().trim().toLowerCase();
        String normalizedNumber = user.getNumber().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("Email already registered");
        }

        if (userRepository.existsByNumber(normalizedNumber)) {
            throw new RuntimeException("Mobile number already registered");
        }

        user.setName(user.getName().trim());
        user.setEmail(normalizedEmail);
        user.setNumber(normalizedNumber);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        user.setCreated_at(new Date());
        user.setUpdated_at(new Date());

        return userRepository.save(user);
    }

    // LOGIN
    public User loginUser(LoginRequest request) {

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new RuntimeException("Password is required");
        }

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new RuntimeException("Invalid password");
        }

        return user;
    }

    // FORGOT PASSWORD
    public String forgotPassword(ForgotPasswordRequest request) {

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        String resetToken = UUID.randomUUID().toString();

        user.setResetToken(resetToken);
        user.setResetTokenExpiry(
                new Date(System.currentTimeMillis() + 15 * 60 * 1000));

        userRepository.save(user);

        // For development only.
        // In production, send this token through email.
        return "Password reset token: " + resetToken;
    }

    // RESET PASSWORD
    public String resetPassword(ResetPasswordRequest request) {

        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() ->
                        new RuntimeException("Invalid reset token"));

        if (user.getResetTokenExpiry() == null ||
                user.getResetTokenExpiry().before(new Date())) {

            throw new RuntimeException("Reset token expired");
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword()));

        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        user.setUpdated_at(new Date());

        userRepository.save(user);

        return "Password reset successfully";
    }
}
