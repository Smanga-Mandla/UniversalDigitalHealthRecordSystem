package com.udhr.backend.controller;

import com.udhr.backend.dto.AuthLoginRequest;
import com.udhr.backend.dto.AuthResponse;
import com.udhr.backend.dto.MfaSetupResponse;
import com.udhr.backend.dto.MfaVerifyRequest;
import com.udhr.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthLoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/mfa/setup")
    public MfaSetupResponse setupMfa(Authentication authentication) {
        return authService.setupMfa(authentication.getName());
    }

    @PostMapping("/mfa/verify")
    public AuthResponse verifyMfa(@Valid @RequestBody MfaVerifyRequest request, Authentication authentication) {
        return authService.verifyAndEnableMfa(authentication.getName(), request);
    }
}
