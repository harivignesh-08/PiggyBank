
package com.project.PiggyBank.Controller;

import java.util.Date;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project.PiggyBank.Dto.ForgotPasswordRequest;
import com.project.PiggyBank.Dto.LoginRequest;
import com.project.PiggyBank.Dto.RegisterRequest;
import com.project.PiggyBank.Dto.ResetPasswordRequest;
import com.project.PiggyBank.Entity.User;
import com.project.PiggyBank.Security.JwtsUtils;
import com.project.PiggyBank.Service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtsUtils jwtsUtils;

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<User> registerUser(
            @Valid @RequestBody RegisterRequest reqUser) {

        User user = new User();

        user.setName(reqUser.getName());
        user.setNumber(reqUser.getNumber());
        user.setEmail(reqUser.getEmail());
        user.setPassword(reqUser.getPassword());

        user.setCreated_at(new Date());
        user.setUpdated_at(new Date());

        User savedUser = authService.registerUser(user);

        // Do not expose password in API response.
        savedUser.setPassword(null);

        return new ResponseEntity<>(savedUser, HttpStatus.CREATED);
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<String> loginUser(
            @RequestBody LoginRequest request) {

        User user = authService.loginUser(request);

        String token = jwtsUtils.generateToken(user.getEmail());

        return ResponseEntity.ok(token);
    }

    // FORGOT PASSWORD
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        String response = authService.forgotPassword(request);

        return ResponseEntity.ok(response);
    }

    // RESET PASSWORD
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        String response = authService.resetPassword(request);

        return ResponseEntity.ok(response);
    }
}
