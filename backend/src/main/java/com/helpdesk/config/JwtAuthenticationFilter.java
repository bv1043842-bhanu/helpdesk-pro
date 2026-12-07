
package com.helpdesk.config;

import com.helpdesk.entity.User;
import com.helpdesk.repository.UserRepository;
import com.helpdesk.service.JwtService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain
    ) throws ServletException, IOException {

        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        System.out.println(
                "JWT CHECK: method=" + request.getMethod()
                + ", path=" + request.getRequestURI()
                + ", authorizationPresent=" + (header != null)
        );

        // No JWT: continue as unauthenticated.
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        try {
            String token = header.substring(7).trim();

            if (token.isEmpty()) {
                chain.doFilter(request, response);
                return;
            }

            String email = jwtService.extractEmail(token);

            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                User user = userRepository.findByEmail(email)
                        .orElse(null);

                if (user == null) {
                    System.out.println("JWT REJECTED: User not found");
                } else if (!jwtService.isTokenValid(token, user)) {
                    System.out.println("JWT REJECTED: Invalid token");
                } else {

                    String role = user.getRole().name();

                    var authorities = List.of(
                            new SimpleGrantedAuthority("ROLE_" + role)
                    );

                    var authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user,
                                    null,
                                    authorities
                            );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    System.out.println(
                            "JWT AUTHENTICATED: email=" + email
                            + ", role=" + role
                            + ", authorities=" + authorities
                    );
                }
            }

        } catch (JwtException | IllegalArgumentException ex) {

            System.out.println(
                    "JWT REJECTED: " + ex.getClass().getSimpleName()
            );

            SecurityContextHolder.clearContext();
        }

        chain.doFilter(request, response);
    }
}
