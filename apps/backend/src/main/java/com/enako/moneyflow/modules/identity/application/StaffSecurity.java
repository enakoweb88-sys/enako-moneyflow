package com.enako.moneyflow.modules.identity.application;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class StaffSecurity {
    private static final Set<String> ROLES = Set.of("operator", "operations_manager", "finance_manager",
        "compliance_officer", "customer_support", "administrator", "ceo");
    private final JdbcTemplate db;
    private final AuthenticatedUserService users;

    public StaffSecurity(JdbcTemplate db, AuthenticatedUserService users) {
        this.db = db;
        this.users = users;
    }

    private static void require(boolean ok) {
        if (!ok) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Staff access denied");
    }

    private static void valid(boolean ok) {
        if (!ok) throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid or stale request");
    }

    private UUID identity(Jwt jwt) {
        require(jwt != null && "aal2".equals(jwt.getClaimAsString("aal"))
            && jwt.getClaimAsString("session_id") != null);
        UUID actor = UUID.fromString(jwt.getSubject());
        require(Boolean.TRUE.equals(db.queryForObject(
            "SELECT EXISTS(SELECT 1 FROM auth.sessions WHERE id=? AND user_id=?)",
            Boolean.class, session(jwt), actor)));
        return actor;
    }

    private UUID session(Jwt jwt) {
        return UUID.fromString(jwt.getClaimAsString("session_id"));
    }

    private void log(UUID actor, String action, String detail, boolean alert) {
        db.update("INSERT INTO staff_events(actor,action,detail,alert) VALUES (?,?,?,?)",
            actor, action, detail, alert);
    }

    private void lockPolicy() {
        db.queryForObject("SELECT singleton FROM staff_policy FOR UPDATE", Integer.class);
    }

    private UUID access(Jwt jwt, boolean admin) {
        UUID actor = identity(jwt);
        var roles = users.currentUser(actor).roles();
        require(admin ? roles.contains("ADMINISTRATOR") : roles.stream().anyMatch(r -> !r.equals("CUSTOMER")));
        require(Boolean.TRUE.equals(db.queryForObject("""
            SELECT EXISTS(SELECT 1 FROM staff_sessions s CROSS JOIN staff_policy p
            WHERE s.id=? AND s.profile_id=? AND ended_at IS NULL
            AND last_activity > now() - make_interval(mins => p.idle_minutes))
            """, Boolean.class, session(jwt), actor)));
        return actor;
    }

    public Map<String,Object> open(Jwt jwt) {
        UUID actor = identity(jwt);
        lockPolicy();
        require(users.currentUser(actor).roles().stream().anyMatch(r -> !r.equals("CUSTOMER")));
        if (db.update("INSERT INTO staff_sessions(id,profile_id) VALUES (?,?) ON CONFLICT DO NOTHING",
                session(jwt), actor) == 1) log(actor, "SIGN_IN", "Authenticator verified", false);
        return check(jwt, false);
    }

    public Map<String,Object> check(Jwt jwt, boolean activity) {
        UUID actor = access(jwt, false);
        if (activity) db.update("UPDATE staff_sessions SET last_activity=now() WHERE id=? AND ended_at IS NULL", session(jwt));
        return Map.of("profile", users.currentUser(actor), "minutes",
            db.queryForObject("SELECT idle_minutes FROM staff_policy", Integer.class));
    }

    public void close(Jwt jwt) {
        UUID actor = identity(jwt);
        if (db.update("UPDATE staff_sessions SET ended_at=now() WHERE id=? AND profile_id=? AND ended_at IS NULL",
                session(jwt), actor) == 1) log(actor, "SIGN_OUT", "Session closed", false);
    }

    public void customerRead(Jwt jwt) {
        UUID actor = access(jwt, false);
        log(actor, "CUSTOMER_DIRECTORY", "Directory request", false);
    }

    public Map<String,Object> directory(Jwt jwt) {
        UUID actor = access(jwt, true);
        log(actor, "STAFF_DIRECTORY", "Viewed staff and invitations", false);
        return Map.of("people", db.queryForList("""
            SELECT p.id,p.email,p.display_name, s.role::text AS role,s.revoked_at IS NOT NULL AS suspended,
            (SELECT max(started_at) FROM staff_sessions WHERE profile_id=p.id) AS last_login
            FROM profiles p JOIN LATERAL (SELECT role,revoked_at FROM staff_role_assignments
            WHERE profile_id=p.id ORDER BY revoked_at DESC NULLS FIRST,assigned_at DESC LIMIT 1) s ON true
            ORDER BY p.email
            """), "invites", db.queryForList("""
            SELECT id,email,role::text AS role,expires_at FROM staff_invitations
            WHERE closed_at IS NULL AND expires_at>now() ORDER BY expires_at DESC
            """), "minutes", db.queryForObject("SELECT idle_minutes FROM staff_policy", Integer.class));
    }

    public List<Map<String,Object>> events(Jwt jwt, long before, boolean alerts, boolean login, String search) {
        UUID actor = access(jwt, true);
        var rows = db.queryForList("""
            SELECT e.id,e.occurred_at,p.email,e.action,e.detail,e.alert FROM staff_events e
            LEFT JOIN profiles p ON p.id=e.actor WHERE e.id < ? AND (NOT ? OR e.alert) AND (NOT ? OR e.action='SIGN_IN')
            AND strpos(lower(concat_ws(' ',p.email,e.action,e.detail)),lower(?))>0
            ORDER BY e.id DESC LIMIT 50
            """, before, alerts, login, search);
        log(actor, "AUDIT_READ", "Viewed security history", false);
        return rows;
    }

    public void denied(Jwt jwt) {
        if (jwt != null) {
            UUID actor = UUID.fromString(jwt.getSubject());
            db.update("""
                INSERT INTO staff_events(actor,action,detail,alert)
                SELECT ?, 'ACCESS_DENIED', 'Staff permission or authentication check failed', true
                WHERE EXISTS (SELECT 1 FROM staff_role_assignments WHERE profile_id=?)
                AND NOT EXISTS (SELECT 1 FROM staff_events WHERE actor=? AND action='ACCESS_DENIED'
                AND occurred_at>now()-interval '1 minute')
                """,actor,actor,actor);
        }
    }

    public record Change(String action, UUID id, String email, String role, Integer minutes) {}

    public record Notice(String email, String subject, String message, UUID invitation) {}

    public Notice change(Jwt jwt, Change command) {
        lockPolicy();
        UUID actor = access(jwt, true);
        String role = command.role();
        UUID target = command.id();
        valid(command.action() != null);
        switch (command.action()) {
            case "TIMEOUT" -> {
                valid(command.minutes()!=null && command.minutes()>=5 && command.minutes()<=30);
                db.update("UPDATE staff_policy SET idle_minutes=?", command.minutes());
                log(actor, "TIMEOUT", command.minutes()+" minutes", true);
            }
            case "INVITE" -> {
                valid(command.email()!=null && role!=null && ROLES.contains(role));
                String email = command.email().strip().toLowerCase(Locale.ROOT);
                valid(email.length()<=320 && email.matches("[^@\\s]+@[^@\\s]+[.][^@\\s]+"));
                db.update("UPDATE staff_invitations SET closed_at=now() WHERE email=? AND closed_at IS NULL", email);
                valid(!Boolean.TRUE.equals(db.queryForObject("""
                    SELECT EXISTS(SELECT 1 FROM auth.users u WHERE lower(u.email)=? AND
                      (EXISTS(SELECT 1 FROM customers c WHERE c.profile_id=u.id)
                       OR EXISTS(SELECT 1 FROM staff_role_assignments s WHERE s.profile_id=u.id)))
                    """,Boolean.class,email)));
                UUID invitation = db.queryForObject("""
                    INSERT INTO staff_invitations(email,role,invited_by) VALUES (?,?::app_role,?) RETURNING id
                    """,UUID.class,email,role,actor);
                log(actor,"INVITE",email+" as "+role,true);
                return new Notice(email,"Join E-NAKO MoneyFlow",
                    "You are invited as " + role.replace('_',' ') + ". Use this email address to register or sign in. "
                    + "Verify your email and set up an authenticator. This private link expires in 24 hours.",invitation);
            }
            case "CANCEL" -> {
                valid(db.update("UPDATE staff_invitations SET closed_at=now() WHERE id=? AND closed_at IS NULL",target)==1);
                log(actor,"CANCEL","Invitation cancelled",true);
            }
            case "SUSPEND", "RESTORE", "ROLE", "REVOKE" -> {
                require(target!=null && !target.equals(actor));
                var current = db.queryForList("""
                    SELECT role::text FROM staff_role_assignments WHERE profile_id=? AND revoked_at IS NULL
                    """,String.class,target);
                boolean restore = command.action().equals("RESTORE");
                valid(restore ? current.isEmpty() && Boolean.TRUE.equals(db.queryForObject(
                    "SELECT EXISTS(SELECT 1 FROM staff_role_assignments WHERE profile_id=?)",Boolean.class,target))
                    : !current.isEmpty());
                if (!command.action().equals("REVOKE")) {
                    db.update("UPDATE staff_invitations SET closed_at=now() WHERE invited_by=? AND closed_at IS NULL",target);
                    db.update("UPDATE staff_role_assignments SET revoked_at=now() WHERE profile_id=? AND revoked_at IS NULL",target);
                    if (!command.action().equals("SUSPEND")) {
                        valid(role!=null && ROLES.contains(role));
                        assign(target,role,actor);
                    }
                }
                db.update("UPDATE staff_sessions SET ended_at=now() WHERE profile_id=? AND ended_at IS NULL",target);
                log(actor,command.action(),target+" "+current+(role==null ? "" : " to "+role),true);
                String description = switch(command.action()) {
                    case "SUSPEND" -> "Your staff access has been suspended.";
                    case "REVOKE" -> "Your staff sessions have been closed.";
                    default -> "Your staff role is now " + role.replace('_',' ') + ". Sign in again to continue.";
                };
                return new Notice(users.currentUser(target).email(),"Staff access changed",description,null);
            }
            default -> valid(false);
        }
        return null;
    }

    private void assign(UUID target, String role, UUID actor) {
        db.update("INSERT INTO staff_role_assignments(profile_id,role,assigned_by) VALUES (?,?::app_role,?)",
            target,role,actor);
    }

    public void eligible(Jwt jwt, UUID invitation) {
        invitationFor(UUID.fromString(jwt.getSubject()),invitation);
    }

    private Map<String,Object> invitationFor(UUID actor, UUID invitation) {
        var matches = db.queryForList("""
            SELECT i.email,i.role::text AS role,i.invited_by FROM staff_invitations i
            JOIN auth.users u ON lower(u.email)=i.email AND u.email_confirmed_at IS NOT NULL
            WHERE i.id=? AND i.closed_at IS NULL AND i.expires_at>now() AND u.id=? AND i.invited_by<>?
            AND EXISTS (SELECT 1 FROM staff_role_assignments WHERE profile_id=i.invited_by
              AND role='administrator' AND revoked_at IS NULL)
            AND NOT EXISTS (SELECT 1 FROM staff_role_assignments WHERE profile_id=u.id)
            AND NOT EXISTS (SELECT 1 FROM customers WHERE profile_id=u.id)
            """,invitation,actor,actor);
        require(matches.size()==1);
        return matches.getFirst();
    }

    public void accept(Jwt jwt, UUID invitation) {
        accept(jwt, invitation, null);
    }

    public Notice accept(Jwt jwt, UUID invitation, String name) {
        UUID actor = identity(jwt);
        lockPolicy();
        var row = invitationFor(actor,invitation);
        String email = (String)row.get("email");
        db.update("INSERT INTO profiles(id,email,display_name) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING",
            actor,email,email);
        if(name!=null && !name.isBlank()){
            valid(name.strip().length()<=100 && name.chars().noneMatch(Character::isISOControl));
            db.update("UPDATE profiles SET display_name=?, updated_at=now() WHERE id=?", name.strip(),actor);
        }
        assign(actor,(String)row.get("role"),(UUID)row.get("invited_by"));
        db.update("UPDATE staff_invitations SET closed_at=now() WHERE id=?",invitation);
        log(actor,"ACCEPT",email+" joined as "+row.get("role"),true);
        return new Notice(users.currentUser((UUID)row.get("invited_by")).email(),
            "Staff invitation accepted",email+" has activated their staff account.",null);
    }
}
