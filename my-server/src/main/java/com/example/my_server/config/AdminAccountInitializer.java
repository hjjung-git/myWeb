package com.example.my_server.config;

import com.example.my_server.domain.Role;
import com.example.my_server.domain.User;
import com.example.my_server.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * 관리자 계정(admin)의 비밀번호를 서버 환경변수 ADMIN_PASSWORD 로 맞춘다.
 * - 비밀번호는 코드·저장소에 두지 않는다(예전 기본값은 공개 저장소에 있었으므로 쓰면 안 된다).
 * - 바꾸는 법: 서버의 /etc/myweb.env 에서 ADMIN_PASSWORD 를 바꾸고 재시작 → 시작할 때 해시를 새로 저장.
 * - ADMIN_PASSWORD 가 비어 있으면 아무것도 바꾸지 않는다(이미 있는 계정은 그대로).
 * - 값은 로그에 남기지 않는다.
 */
@Component
public class AdminAccountInitializer implements CommandLineRunner
{
    private static final Logger log = LoggerFactory.getLogger(AdminAccountInitializer.class);
    private static final String ADMIN_LOGIN_ID = "admin";
    private static final int MIN_LENGTH = 12;
    private static final int BCRYPT_MAX_BYTES = 72;

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final String adminPassword;

    public AdminAccountInitializer(UserRepository userRepository,
                                   BCryptPasswordEncoder passwordEncoder,
                                   @Value("${myweb.admin.password:}") String adminPassword)
    {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminPassword = adminPassword == null ? "" : adminPassword.strip();
    }

    @Override
    @Transactional
    public void run(String... args)
    {
        Optional<User> existing = userRepository.findByLoginId(ADMIN_LOGIN_ID);

        if (adminPassword.isEmpty())
        {
            if (existing.isEmpty())
                log.warn("관리자 계정이 없고 ADMIN_PASSWORD도 비어 있어 계정을 만들지 않았습니다.");
            return;
        }
        if (adminPassword.length() < MIN_LENGTH)
        {
            log.warn("ADMIN_PASSWORD가 {}자보다 짧아 적용하지 않았습니다.", MIN_LENGTH);
            return;
        }
        if (adminPassword.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES)
        {
            log.warn("ADMIN_PASSWORD가 {}바이트를 넘어 적용하지 않았습니다(BCrypt 한도).", BCRYPT_MAX_BYTES);
            return;
        }

        if (existing.isEmpty())
        {
            User admin = new User();
            admin.setLoginId(ADMIN_LOGIN_ID);
            admin.setUsername("관리자");
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            log.info("관리자 계정(admin)을 만들었습니다.");
            return;
        }

        User admin = existing.get();
        if (!passwordEncoder.matches(adminPassword, admin.getPassword()))
        {
            admin.setPassword(passwordEncoder.encode(adminPassword));
            userRepository.save(admin);
            log.info("관리자 비밀번호를 ADMIN_PASSWORD 값으로 바꿨습니다.");
        }
    }
}
