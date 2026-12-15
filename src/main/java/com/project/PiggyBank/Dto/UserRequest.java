package com.project.PiggyBank.Dto;

import java.util.Date;

import lombok.Data;

@Data
public class UserRequest {
    Long id;
    private String name;
    private String email;
    private String number;
    private Date createdAt;
    private boolean active = true;
}
