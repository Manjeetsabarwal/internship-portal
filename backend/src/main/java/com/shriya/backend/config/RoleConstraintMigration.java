package com.shriya.backend.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(-100)
@RequiredArgsConstructor
public class RoleConstraintMigration implements CommandLineRunner {
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        // Older portal schemas created a closed enum check constraint for STUDENT/ADMIN.
        // Role is now an extensible application enum so instructor accounts can be seeded safely.
        jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
    }
}
