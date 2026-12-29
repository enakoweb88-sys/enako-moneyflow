package com.enako.moneyflow.modules.customer.application;

import com.enako.moneyflow.modules.identity.application.AuthenticatedUserService;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerDirectory {
    private static final Set<String> READERS = Set.of("ADMINISTRATOR", "OPERATIONS_MANAGER",
        "COMPLIANCE_OFFICER", "CUSTOMER_SUPPORT", "CEO");
    private static final int PAGE_SIZE = 25;
    private final AuthenticatedUserService users;
    private final JdbcTemplate jdbc;

    public CustomerDirectory(AuthenticatedUserService users, JdbcTemplate jdbc) {
        this.users = users;
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public Page list(UUID staffId, int page, String search) {
        if (users.currentUser(staffId).roles().stream().noneMatch(READERS::contains)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        if (page < 0 || search.length() > 200) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        var rows = jdbc.query("""
            SELECT c.customer_number, p.display_name, p.email, c.status, c.kyc_status, c.kyc_tier
            FROM customers c JOIN profiles p ON p.id = c.profile_id
            WHERE position(lower(?) in lower(concat_ws(' ', c.customer_number, p.display_name, p.email))) > 0
            ORDER BY c.created_at DESC, c.id
            LIMIT ? OFFSET ?
            """, (row, index) -> new Entry(row.getString("customer_number"), row.getString("display_name"),
                row.getString("email"), row.getString("status"), row.getString("kyc_status"), row.getShort("kyc_tier")),
            search.trim(), PAGE_SIZE + 1, (long) page * PAGE_SIZE);
        return new Page(rows.stream().limit(PAGE_SIZE).toList(), rows.size() > PAGE_SIZE);
    }

    public record Entry(String customerNumber, String displayName, String email, String status,
                        String kycStatus, short kycTier) { }
    public record Page(List<Entry> customers, boolean hasMore) { }
}
