package com.example.bloodbank.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import com.example.bloodbank.entity.Admin;
import com.example.bloodbank.repository.AdminRepository;

@Component
public class AdminInitializer implements ApplicationRunner {
    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String email;
    private final String password;

    public AdminInitializer(AdminRepository adminRepository, PasswordEncoder passwordEncoder,
                            @Value("${app.admin.username}") String username,
                            @Value("${app.admin.email}") String email,
                            @Value("${app.admin.password}") String password) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!StringUtils.hasText(username) && !StringUtils.hasText(email) && !StringUtils.hasText(password)) {
            logger.warn("No admin account configured. Set ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD to enable login.");
            return;
        }
        if (!StringUtils.hasText(username) || !StringUtils.hasText(email) || !StringUtils.hasText(password)) {
            throw new IllegalStateException("ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD must all be configured");
        }
        if (!adminRepository.findByUsername(username).isPresent()) {
            adminRepository.save(new Admin(username, email, passwordEncoder.encode(password)));
        }
    }
}
