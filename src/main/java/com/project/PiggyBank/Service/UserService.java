
package com.project.PiggyBank.Service;

import java.util.Date;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.PiggyBank.Dto.ChangePasswordRequest;
import com.project.PiggyBank.Dto.UserRequest;
import com.project.PiggyBank.Entity.User;
import com.project.PiggyBank.Repository.Repository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final Repository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Get user details
    public UserRequest getUserDetails(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return mapToResponse(user);
    }

    // Update user details
    @Transactional
    public UserRequest updateUserDetails(
            String email, UserRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (request.getName() == null || request.getName().isBlank()) {
            throw new RuntimeException("Full name is required");
        }
        if (request.getNumber() == null || request.getNumber().isBlank()) {
            throw new RuntimeException("Phone number is required");
        }

        String trimmedNumber = request.getNumber().trim();
        if (!trimmedNumber.equals(user.getNumber())
                && userRepository.existsByNumber(trimmedNumber)) {
            throw new RuntimeException("Mobile number already registered");
        }

        user.setName(request.getName().trim());
        user.setNumber(trimmedNumber);
        user.setUpdated_at(new Date());

        User updatedUser = userRepository.save(user);

        return mapToResponse(updatedUser);
    }

    // Change password
    @Transactional
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank()) {
            throw new RuntimeException("Current password is required");
        }

        // Verify current password
        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new RuntimeException(
                    "Current password is incorrect");
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters");
        }

        // Verify new password
        if (!request.getNewPassword().equals(
                request.getConfirmPassword())) {

            throw new RuntimeException(
                    "New password and confirm password do not match");
        }

        // Encode and save new password
        user.setPassword(
                passwordEncoder.encode(request.getNewPassword()));
        user.setUpdated_at(new Date());

        userRepository.save(user);
    }

    // Convert User entity to UserRequest DTO
    private UserRequest mapToResponse(User user) {

        UserRequest response = new UserRequest();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setNumber(user.getNumber());
        response.setCreatedAt(user.getCreated_at());
        response.setActive(true);

        return response;
    }
}
