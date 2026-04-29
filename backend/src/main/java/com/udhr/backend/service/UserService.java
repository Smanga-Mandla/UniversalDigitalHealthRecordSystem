package com.udhr.backend.service;

import com.udhr.backend.dto.UserCreateRequest;
import com.udhr.backend.dto.UserResponse;
import com.udhr.backend.model.AppUser;
import com.udhr.backend.model.UserRole;
import com.udhr.backend.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class UserService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return appUserRepository.findAll().stream().map(UserResponse::fromEntity).toList();
    }

    public UserResponse createUser(UserCreateRequest request) {
        if (appUserRepository.existsByUsername(request.username())) {
            throw new ResponseStatusException(BAD_REQUEST, "Username already exists");
        }

        AppUser user = new AppUser();
        user.setFullName(request.fullName().trim());
        user.setUsername(request.username().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(parseRole(request.role()));
        user.setFacilityName(request.facilityName().trim());

        return UserResponse.fromEntity(appUserRepository.save(user));
    }

    public UserResponse resetPassword(String username, String newPassword) {
        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        return UserResponse.fromEntity(appUserRepository.save(user));
    }

    private UserRole parseRole(String role) {
        try {
            return UserRole.valueOf(role.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "Invalid role");
        }
    }
}
