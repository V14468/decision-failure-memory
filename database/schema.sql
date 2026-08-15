-- Decision / Failure Memory
-- Initial relational schema


CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name STRING NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE TABLE IF NOT EXISTS decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id),

    title STRING NOT NULL,
    description STRING NOT NULL,

    outcome STRING NOT NULL
        CHECK (outcome IN ('adopted', 'abandoned')),

    reason_text STRING,

    logged_by STRING NOT NULL,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE TABLE IF NOT EXISTS constraints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id UUID NOT NULL REFERENCES decisions(id),

    description STRING NOT NULL,

    status STRING NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'resolved', 'unknown')),

    suggested_status STRING
        CHECK (suggested_status IS NULL OR
               suggested_status IN ('active', 'resolved', 'unknown')),

    suggested_reason STRING,

    confirmed_by STRING,
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE TABLE IF NOT EXISTS proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id),

    text STRING NOT NULL,

    proposed_by STRING NOT NULL,
    proposed_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    matched_decision_id UUID REFERENCES decisions(id)
);

-- Vector memory

ALTER TABLE decisions
ADD COLUMN IF NOT EXISTS reason_embedding VECTOR(1024);

ALTER TABLE proposals
ADD COLUMN IF NOT EXISTS embedding VECTOR(1024);
