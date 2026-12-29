package com.enako.moneyflow;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.enako.moneyflow.modules.customer.application.CustomerDirectory;
import com.enako.moneyflow.modules.identity.application.AuthenticatedUserService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.datasource.SingleConnectionDataSource;
import org.springframework.web.server.ResponseStatusException;

class CustomerDirectoryTest {
    @Test
    void enforcesActiveStaffPermissionsAndSearchesRealRecords() {
        try (var source = new SingleConnectionDataSource("jdbc:h2:mem:directory;MODE=PostgreSQL", true)) {
            var jdbc = new JdbcTemplate(source);
            jdbc.execute("CREATE TABLE profiles(id UUID, email VARCHAR, display_name VARCHAR)");
            jdbc.execute("CREATE TABLE staff_role_assignments(profile_id UUID, role VARCHAR, revoked_at TIMESTAMP)");
            jdbc.execute("""
                CREATE TABLE customers(id UUID, profile_id UUID, customer_number VARCHAR,
                    status VARCHAR, kyc_status VARCHAR, kyc_tier SMALLINT, created_at TIMESTAMP)
                """);
            var profile = UUID.randomUUID();
            jdbc.update("INSERT INTO profiles VALUES (?, 'test@example.invalid', 'Test Customer')", profile);
            jdbc.update("INSERT INTO customers VALUES (?, ?, 'CUS-1', 'active', 'pending', 1, CURRENT_TIMESTAMP)",
                UUID.randomUUID(), profile);
            var users = new AuthenticatedUserService(new NamedParameterJdbcTemplate(jdbc));
            var directory = new CustomerDirectory(users, jdbc);
            assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> directory.list(profile, 0, "")).getStatusCode());
            jdbc.update("INSERT INTO staff_role_assignments VALUES (?, 'administrator', NULL)", profile);
            assertEquals("CUS-1", directory.list(profile, 0, "TEST").customers().getFirst().customerNumber());
            assertEquals(1, directory.list(profile, 0, "").customers().size());
            assertEquals(0, directory.list(profile, 0, "%").customers().size());
            assertEquals(0, directory.list(profile, 1, "").customers().size());
            jdbc.update("UPDATE staff_role_assignments SET revoked_at = CURRENT_TIMESTAMP");
            assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> directory.list(profile, 0, "")).getStatusCode());
        }
    }
}
