package com.resumeanalyzer.api.service;

import com.resumeanalyzer.api.model.User;
import com.resumeanalyzer.api.model.dto.AuthRequest;
import com.resumeanalyzer.api.model.dto.AuthResponse;
import com.resumeanalyzer.api.model.dto.RegisterRequest;

public interface AuthService {
    User register(RegisterRequest registerRequest);
    AuthResponse login(AuthRequest authRequest);
}
