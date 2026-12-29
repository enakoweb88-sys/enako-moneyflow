package com.enako.moneyflow.modules.customer.api;

import com.enako.moneyflow.modules.customer.application.CustomerDirectory;
import java.util.UUID;
import com.enako.moneyflow.modules.identity.application.StaffSecurity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CustomerDirectoryController {
    private final CustomerDirectory directory;

    private final StaffSecurity security;

    public CustomerDirectoryController(CustomerDirectory directory, StaffSecurity security) {
        this.security = security;
        this.directory = directory;
    }

    @GetMapping("/api/v1/admin/customers")
    public CustomerDirectory.Page customers(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "") String search) {
        security.customerRead(jwt);
        return directory.list(UUID.fromString(jwt.getSubject()), page, search);
    }
}
