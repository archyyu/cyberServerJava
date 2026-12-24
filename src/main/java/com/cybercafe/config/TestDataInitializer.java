package com.cybercafe.config;

import com.cybercafe.model.User;
import com.cybercafe.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "spring.profiles.active", havingValue = "test")
public class TestDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // Create test user for H2 database
        String testAccount = "admin";
        String testPassword = "admin123";
        String salt = "test-salt";
        String hashedPassword = DigestUtils.md5Hex(testPassword + salt);

        User existingUser = userRepository.findById(1L).orElse(null);
        if (existingUser == null) {
            User user = new User();
            user.setUserid(1L);
            user.setGid(1L);
            user.setAccount(testAccount);
            user.setPassword(hashedPassword);
            user.setSalt(salt);
            
            userRepository.save(user);
            log.info("Created test user: account={}, password={}", testAccount, testPassword);
        } else {
            log.info("Test user already exists: account={}", existingUser.getAccount());
        }

        // Also create a netbar
        // Note: Netbar doesn't have a repository, so we can't create it here
        // For testing, the gid=1 will work with the existing code
    }
}
