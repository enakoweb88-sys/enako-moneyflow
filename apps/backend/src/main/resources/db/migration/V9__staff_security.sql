CREATE TABLE staff_policy (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    idle_minutes INTEGER NOT NULL CHECK (idle_minutes BETWEEN 5 AND 30)
);
INSERT INTO staff_policy VALUES (1,15);

CREATE TABLE staff_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(320) NOT NULL,
    role app_role NOT NULL CHECK (role <> 'customer'),
    invited_by UUID NOT NULL REFERENCES profiles(id),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
    closed_at TIMESTAMPTZ
);

CREATE TABLE staff_sessions (
    id UUID PRIMARY KEY,
    profile_id UUID NOT NULL REFERENCES profiles(id),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_activity TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ
);
CREATE INDEX staff_sessions_open ON staff_sessions(profile_id) WHERE ended_at IS NULL;

CREATE TABLE staff_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    actor UUID NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL,
    alert BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX staff_events_actor ON staff_events(actor,id DESC);
ALTER TABLE staff_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_policy ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON staff_policy, staff_events, staff_sessions, staff_invitations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE staff_events_id_seq FROM PUBLIC, anon, authenticated;
