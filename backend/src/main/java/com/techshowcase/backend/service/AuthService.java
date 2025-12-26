package com.techshowcase.backend.service;

import com.techshowcase.backend.dto.AuthResponse;
import com.techshowcase.backend.dto.LoginRequest;
import com.techshowcase.backend.dto.UserDto;
import com.techshowcase.backend.entity.User;
import com.techshowcase.backend.exception.InvalidCredentialsException;
import com.techshowcase.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    public AuthResponse register(UserDto userDto) {
        if (userRepository.existsByUsername(userDto.getUsername())) {
            throw new InvalidCredentialsException("Username already exists");
        }
        
        if (userRepository.existsByEmail(userDto.getEmail())) {
            throw new InvalidCredentialsException("Email already exists");
        }
        
        User user = new User();
        user.setUsername(userDto.getUsername());
        user.setEmail(userDto.getEmail());
        user.setPassword(userDto.getPassword()); // In production, use BCrypt
        user.setRole(userDto.getRole() != null ? userDto.getRole() : "viewer");
        
        User savedUser = userRepository.save(user);
        
        return new AuthResponse(
            "Registration successful",
            savedUser.getId(),
            savedUser.getUsername(),
            savedUser.getRole()
        );
    }
    
    public AuthResponse login(LoginRequest loginRequest) {
        User user = userRepository.findByUsername(loginRequest.getUsername())
            .orElseThrow(() -> new InvalidCredentialsException("Invalid username or password"));
        
        // In production, use BCrypt password matching
        if (!user.getPassword().equals(loginRequest.getPassword())) {
            throw new InvalidCredentialsException("Invalid username or password");
        }
        
        return new AuthResponse(
            "Login successful",
            user.getId(),
            user.getUsername(),
            user.getRole()
        );
    }
}
