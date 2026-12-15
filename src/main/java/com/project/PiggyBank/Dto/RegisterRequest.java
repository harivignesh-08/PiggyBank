package com.project.PiggyBank.Dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Full name is required")
    String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email address")
    String email;

    @NotBlank(message = "Phone number is required")
    String number;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must contain at least 8 characters")
    String password;
}
