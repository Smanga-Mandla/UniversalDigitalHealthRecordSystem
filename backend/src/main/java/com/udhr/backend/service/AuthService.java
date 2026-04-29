package com.udhr.backend.service;

import com.udhr.backend.dto.AuthLoginRequest;
import com.udhr.backend.dto.AuthResponse;
import com.udhr.backend.dto.MfaSetupResponse;
import com.udhr.backend.dto.MfaVerifyRequest;
import com.udhr.backend.dto.UserResponse;
import com.udhr.backend.model.AppUser;
import com.udhr.backend.repository.AppUserRepository;
import com.udhr.backend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TotpService totpService;

    public AuthService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder, JwtService jwtService, TotpService totpService) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.totpService = totpService;
    }

    public AuthResponse login(AuthLoginRequest request) {
        AppUser user = appUserRepository.findByUsername(request.username())
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid username or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid username or password");
        }

        if (user.isMfaEnabled()) {
            if (!totpService.verify(user.getMfaSecret(), request.mfaCode())) {
                throw new ResponseStatusException(UNAUTHORIZED, "Invalid MFA code");
            }
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.fromEntity(user), false, "Login successful");
    }

    public MfaSetupResponse setupMfa(String username) {
        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "User not found"));

        String secret = totpService.generateSecret();
        user.setMfaSecret(secret);
        user.setMfaEnabled(false);
        appUserRepository.save(user);

        String uri = totpService.buildOtpAuthUrl("UDHR", user.getUsername(), secret);
        return new MfaSetupResponse(secret, uri);
    }

    public AuthResponse verifyAndEnableMfa(String username, MfaVerifyRequest request) {
        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "User not found"));

        if (!totpService.verify(user.getMfaSecret(), request.code())) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid MFA code");
        }

        user.setMfaEnabled(true);
        appUserRepository.save(user);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.fromEntity(user), false, "MFA enabled");
    }
}
