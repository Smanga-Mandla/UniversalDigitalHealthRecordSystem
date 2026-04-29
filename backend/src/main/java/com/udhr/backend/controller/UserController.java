package com.udhr.backend.controller;

import com.udhr.backend.dto.UserCreateRequest;
import com.udhr.backend.dto.PasswordResetRequest;
import com.udhr.backend.dto.UserResponse;
import com.udhr.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponse> getAll() {
        return userService.getAllUsers();
    }

    @PostMapping
    public UserResponse create(@Valid @RequestBody UserCreateRequest request) {
        return userService.createUser(request);
    }

    @PatchMapping("/{username}/reset-password")
    public UserResponse resetPassword(@PathVariable String username, @Valid @RequestBody PasswordResetRequest request) {
        return userService.resetPassword(username, request.newPassword());
    }
}
