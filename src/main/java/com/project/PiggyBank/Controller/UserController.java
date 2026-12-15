
package com.project.PiggyBank.Controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project.PiggyBank.Dto.UserRequest;
import com.project.PiggyBank.Dto.ChangePasswordRequest;
import com.project.PiggyBank.Service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // Get logged-in user details
    @GetMapping("/me")
    public ResponseEntity<UserRequest> getUserDetails(
            Principal principal) {

        UserRequest user =
                userService.getUserDetails(principal.getName());

        return ResponseEntity.ok(user);
    }

    // Update logged-in user profile
    @PutMapping("/me")
    public ResponseEntity<UserRequest> updateUserDetails(
            @RequestBody UserRequest request,
            Principal principal) {

        UserRequest updatedUser =
                userService.updateUserDetails(
                        principal.getName(), request);

        return ResponseEntity.ok(updatedUser);
    }

    // Change logged-in user password
    @PatchMapping("/me/password")
    public ResponseEntity<String> changePassword(
            @RequestBody ChangePasswordRequest request,
            Principal principal) {

        userService.changePassword(
                principal.getName(), request);

        return ResponseEntity.ok(
                "Password changed successfully");
    }
}
