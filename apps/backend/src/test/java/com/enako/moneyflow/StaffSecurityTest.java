package com.enako.moneyflow;

import com.enako.moneyflow.modules.identity.application.AuthenticatedUserService;
import com.enako.moneyflow.modules.identity.application.StaffSecurity;
import com.enako.moneyflow.modules.identity.application.StaffSecurity.Change;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class StaffSecurityTest {
    private Jwt token(UUID user, UUID session, String aal) {
        return Jwt.withTokenValue("test").header("alg","test").subject(user.toString())
            .claim("session_id",session.toString()).claim("aal",aal).build();
    }

    @Test
    void rejectsPasswordOnlyBeforeDatabaseAccess() {
        var security = new StaffSecurity(null,null);
        var password = token(UUID.randomUUID(),UUID.randomUUID(),"aal1");
        assertThrows(ResponseStatusException.class, () -> security.open(password));
        assertThrows(ResponseStatusException.class, () -> security.directory(password));
        assertThrows(ResponseStatusException.class, () -> security.customerRead(password));
    }

    @Test
    @EnabledIfEnvironmentVariable(named="STAFF_TEST_PASSWORD",matches=".+")
    void isolatedPostgresLifecycle() {
        var source = new DriverManagerDataSource("jdbc:postgresql://127.0.0.1:56546/staff_test",
            "postgres",System.getenv("STAFF_TEST_PASSWORD"));
        var db = new JdbcTemplate(source);
        db.execute("CREATE SCHEMA IF NOT EXISTS auth");
        db.execute("CREATE TABLE IF NOT EXISTS auth.users(id UUID PRIMARY KEY,email text,email_confirmed_at timestamptz)");
        db.execute("CREATE TABLE IF NOT EXISTS auth.sessions(id UUID PRIMARY KEY,user_id UUID)");
        Flyway.configure().dataSource(source).locations("classpath:db/migration").load().migrate();
        var security = new StaffSecurity(db,new AuthenticatedUserService(new NamedParameterJdbcTemplate(db)));
        UUID owner = UUID.randomUUID(), invited = UUID.randomUUID(), a = UUID.randomUUID(), b = UUID.randomUUID();
        Jwt admin = token(owner,a,"aal2"), staff = token(invited,b,"aal2");
        String email = invited+"@example.org";
        db.update("INSERT INTO auth.users VALUES (?,?,now()),(?,?,now())",owner,owner+"@example.org",invited,email);
        db.update("INSERT INTO auth.sessions VALUES (?,?),(?,?)",a,owner,b,invited);
        db.update("INSERT INTO profiles(id,email,display_name) VALUES (?,?,'Admin')",owner,owner+"@example.org");
        db.update("INSERT INTO staff_role_assignments(profile_id,role) VALUES (?,'administrator')",owner);
        security.open(admin);
        security.denied(admin);
        assertFalse(security.events(admin,Long.MAX_VALUE,true,false,"ACCESS_DENIED").isEmpty());
        assertFalse(security.events(admin,Long.MAX_VALUE,false,true,"example.org").isEmpty());
        assertThrows(ResponseStatusException.class, () -> security.change(admin,new Change("SUSPEND",owner,null,null,null)));
        security.change(admin,new Change("INVITE",null,email,"operator",null));
        UUID invite = db.queryForObject("SELECT id FROM staff_invitations WHERE email=?",UUID.class,email);
        assertThrows(ResponseStatusException.class, () -> security.accept(admin,invite));
        security.accept(staff,invite);
        assertThrows(ResponseStatusException.class, () -> security.accept(staff,invite));
        security.open(staff);
        assertThrows(ResponseStatusException.class, () -> security.directory(staff));
        security.change(admin,new Change("ROLE",invited,null,"finance_manager",null));
        assertThrows(ResponseStatusException.class, () -> security.open(staff));
        security.change(admin,new Change("SUSPEND",invited,null,null,null));
        security.change(admin,new Change("RESTORE",invited,null,"operator",null));
        security.change(admin,new Change("TIMEOUT",null,null,null,10));
        assertEquals(10,security.directory(admin).get("minutes"));
        assertFalse(security.events(admin,Long.MAX_VALUE,true,false,"suspend").isEmpty());
        db.update("UPDATE staff_sessions SET last_activity=now()-interval '11 minutes' WHERE id=?",a);
        assertThrows(ResponseStatusException.class, () -> security.check(admin,true));
        security.close(admin);
        assertThrows(ResponseStatusException.class, () -> security.open(admin));
    }
}
