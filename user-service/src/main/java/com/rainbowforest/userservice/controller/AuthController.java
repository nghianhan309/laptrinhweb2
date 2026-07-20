package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.dto.JwtAuthenticationResponse;
import com.rainbowforest.userservice.dto.LoginRequest;
import com.rainbowforest.userservice.dto.RefreshTokenRequest;
import com.rainbowforest.userservice.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Autowired
    private com.rainbowforest.userservice.security.CustomUserDetailsService customUserDetailsService;

    private static final long REFRESH_TOKEN_EXPIRATION = 7; // days

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            String jwt = tokenProvider.generateToken(authentication);
            String refreshToken = tokenProvider.generateRefreshToken();

            // Save refresh token to Redis with token as key and username as value
            redisTemplate.opsForValue().set(
                    refreshToken,
                    loginRequest.getUsername(),
                    REFRESH_TOKEN_EXPIRATION,
                    TimeUnit.DAYS
            );

            return ResponseEntity.ok(new JwtAuthenticationResponse(jwt, refreshToken));
        } catch (org.springframework.security.authentication.BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new java.util.HashMap<String, String>() {{
                put("message", "Sai tài khoản hoặc mật khẩu.");
            }});
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new java.util.HashMap<String, String>() {{
                put("message", "Lỗi xác thực người dùng.");
            }});
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestBody RefreshTokenRequest request) {
        String username = redisTemplate.opsForValue().get(request.getRefreshToken());
        if (username != null) {
            // Load user details
            org.springframework.security.core.userdetails.UserDetails userDetails = 
                customUserDetailsService.loadUserByUsername(username);
            
            // Create Authentication
            UsernamePasswordAuthenticationToken authentication = 
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
            
            // Generate new token
            String jwt = tokenProvider.generateToken(authentication);
            
            return ResponseEntity.ok(new JwtAuthenticationResponse(jwt, request.getRefreshToken()));
        }
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Invalid Refresh Token");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody RefreshTokenRequest request) {
        redisTemplate.delete(request.getRefreshToken());
        return ResponseEntity.ok("Logged out successfully");
    }
}
