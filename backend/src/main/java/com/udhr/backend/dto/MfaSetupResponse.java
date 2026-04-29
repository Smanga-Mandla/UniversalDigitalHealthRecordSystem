package com.udhr.backend.dto;

public record MfaSetupResponse(String secret, String qrCodeUrl) {}
