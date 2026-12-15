package com.project.PiggyBank.Dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RefreshRequest {
    @NotNull
    private String refreshedToken;
}
