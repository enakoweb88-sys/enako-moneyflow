package com.enako.moneyflow.modules.identity.api;

import com.enako.moneyflow.modules.identity.application.StaffSecurity;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/staff")
public class StaffController {
    private final StaffSecurity security;

    public StaffController(StaffSecurity security) {
        this.security = security;
    }

    @PostMapping("/login")
    public Map<String,Object> login(@AuthenticationPrincipal Jwt jwt) {
        return security.open(jwt);
    }

    @PostMapping("/check")
    public Map<String,Object> check(@AuthenticationPrincipal Jwt jwt, @RequestParam boolean activity) {
        return security.check(jwt,activity);
    }

    @PostMapping("/logout")
    public void logout(@AuthenticationPrincipal Jwt jwt) {
        security.close(jwt);
    }

    @GetMapping("/eligibility/{invitation}")
    public void eligible(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID invitation) {
        security.eligible(jwt,invitation);
    }

    @PostMapping("/accept/{invitation}")
    public void accept(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID invitation) {
        security.accept(jwt,invitation);
    }

    @GetMapping
    public Map<String,Object> directory(@AuthenticationPrincipal Jwt jwt) {
        return security.directory(jwt);
    }

    @PostMapping
    public void change(@AuthenticationPrincipal Jwt jwt, @RequestBody StaffSecurity.Change change) {
        security.change(jwt,change);
    }

    @GetMapping("/events")
    public List<Map<String,Object>> events(@AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue="9223372036854775807") long before,
        @RequestParam(defaultValue="false") boolean alerts, @RequestParam(defaultValue="false") boolean login, @RequestParam(defaultValue="") String search) {
        return security.events(jwt,before,alerts,login,search);
    }
}
