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

    private final com.enako.moneyflow.modules.notification.application.ResendEmailService mail;

    public StaffController(StaffSecurity security, com.enako.moneyflow.modules.notification.application.ResendEmailService mail) {
        this.mail = mail;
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

    private Map<String,String> notifyStaff(StaffSecurity.Notice notice) {
        // The service transaction has committed before any external delivery attempt.
        String result = notice == null ? "NONE" :
            mail.staffMail(notice.email(),notice.subject(),notice.message(),notice.invitation());
        return Map.of("emailStatus",result);
    }

    public record Acceptance(String name) {}

    @PostMapping("/accept/{invitation}")
    public Map<String,String> accept(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID invitation,
        @RequestBody(required=false) Acceptance request) {
        return notifyStaff(security.accept(jwt,invitation,request==null?null:request.name()));
    }

    @GetMapping
    public Map<String,Object> directory(@AuthenticationPrincipal Jwt jwt) {
        return security.directory(jwt);
    }

    @PostMapping
    public Map<String,String> change(@AuthenticationPrincipal Jwt jwt, @RequestBody StaffSecurity.Change change) {
        return notifyStaff(security.change(jwt,change));
    }

    @GetMapping("/events")
    public List<Map<String,Object>> events(@AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue="9223372036854775807") long before,
        @RequestParam(defaultValue="false") boolean alerts, @RequestParam(defaultValue="false") boolean login, @RequestParam(defaultValue="") String search) {
        return security.events(jwt,before,alerts,login,search);
    }
}
