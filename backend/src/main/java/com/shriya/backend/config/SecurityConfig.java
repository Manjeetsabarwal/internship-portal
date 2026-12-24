package com.shriya.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import com.shriya.backend.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpMethod;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> disableServletRegistration(JwtAuthenticationFilter filter) {
        FilterRegistrationBean<JwtAuthenticationFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

    http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .formLogin(form -> form.disable())
            .httpBasic(httpBasic -> httpBasic.disable())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                    .requestMatchers("/auth/login", "/auth/register", "/auth/reset-password", "/auth/reset-student-password", "/api/auth/**").permitAll()
                    .requestMatchers("/api/programs", "/api/programs/**", "/api/catalog/universities", "/api/catalog/universities/**", "/api/catalog/colleges", "/api/catalog/colleges/**", "/api/enrollment/**").permitAll()
                    .requestMatchers("/documents/verify/**", "/documents/download/**", "/api/documents/verify/**", "/api/documents/download/**").permitAll()
                    .requestMatchers("/api/documents/**").permitAll()
                    .requestMatchers("/api/instructor/**").hasRole("INSTRUCTOR")
                    .requestMatchers("/api/profile/**").permitAll()
                    .requestMatchers("/api/internships/**").permitAll()
                    .requestMatchers("/api/applications/**").permitAll()
                    .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")
                    .requestMatchers("/api/notifications/**").permitAll()
                    .requestMatchers("/api/users/**").permitAll()
                    .requestMatchers("/api/saved/**").permitAll()
                    .requestMatchers("/api/resume/**").permitAll()
                    .requestMatchers("/uploads/**").permitAll()
                    .requestMatchers("/api/test-email").permitAll()
                    .anyRequest().authenticated()
            );

    return http.build();
}
}
