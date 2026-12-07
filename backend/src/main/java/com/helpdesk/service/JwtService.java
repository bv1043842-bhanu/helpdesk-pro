
package com.helpdesk.service;

import com.helpdesk.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;

    private static final long EXPIRATION_MS =
            24 * 60 * 60 * 1000L;

    public JwtService(
            @Value("${app.jwt.secret}") String secret
    ) {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        this.key = Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate JWT token
    public String generateToken(User user) {

        Date now = new Date();

        Date expiry = new Date(
                now.getTime() + EXPIRATION_MS
        );

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }

    // Extract all claims from JWT
    public Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Extract email from JWT
    public String extractEmail(String token) {

        return extractClaims(token).getSubject();
    }

    // Validate JWT against database user
    public boolean isTokenValid(
            String token,
            User user
    ) {

        Claims claims = extractClaims(token);

        return user.getEmail().equals(claims.getSubject())
                && claims.getExpiration() != null
                && claims.getExpiration().after(new Date());
    }
}
