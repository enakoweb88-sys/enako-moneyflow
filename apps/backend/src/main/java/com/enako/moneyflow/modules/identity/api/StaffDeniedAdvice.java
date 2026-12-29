package com.enako.moneyflow.modules.identity.api;

import com.enako.moneyflow.modules.identity.application.StaffSecurity;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice(basePackages={"com.enako.moneyflow.modules.identity.api","com.enako.moneyflow.modules.customer.api"})
public class StaffDeniedAdvice {
    private final StaffSecurity security;
    public StaffDeniedAdvice(StaffSecurity security) {
        this.security = security;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Void> denied(ResponseStatusException error, HttpServletRequest request,
        Authentication authentication) {
        if (!request.getRequestURI().startsWith("/api/v1/admin/")) throw error;
        if (error.getStatusCode().value()==403 && authentication!=null
            && authentication.getPrincipal() instanceof Jwt jwt) security.denied(jwt);
        return ResponseEntity.status(error.getStatusCode()).build();
    }
}
