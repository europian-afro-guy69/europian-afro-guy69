-- TeamVault Database Schema
-- PostgreSQL (Neon serverless compatible)

-- Users table (mirrors Clerk auth, but holds app-level metadata)
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email       TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    avatar_url  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vaults: shared budget containers for teams
CREATE TABLE vaults (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                    TEXT NOT NULL,
    description             TEXT,
    budget_total            NUMERIC(12,2) NOT NULL DEFAULT 0,
    budget_remaining        NUMERIC(12,2) NOT NULL DEFAULT 0,
    auto_approve_threshold  NUMERIC(12,2) NOT NULL DEFAULT 50.00,
    created_by              UUID NOT NULL REFERENCES users(id),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vault membership with roles
CREATE TABLE vault_members (
    vault_id    UUID NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role        TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member', 'viewer')),
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (vault_id, user_id)
);

-- Purchase requests submitted by members
CREATE TABLE purchase_requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vault_id        UUID NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id),
    description     TEXT NOT NULL,
    amount          NUMERIC(12,2) NOT NULL,
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
    receipt_url     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    decided_at      TIMESTAMPTZ
);

-- Votes on purchase requests (for amounts above auto_approve_threshold)
CREATE TABLE votes (
    request_id  UUID NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id),
    vote        TEXT NOT NULL CHECK (vote IN ('approve', 'reject')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (request_id, user_id)
);

-- Transaction ledger for full audit trail
CREATE TABLE transactions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vault_id    UUID NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
    request_id  UUID REFERENCES purchase_requests(id) ON DELETE SET NULL,
    amount      NUMERIC(12,2) NOT NULL,
    type        TEXT NOT NULL CHECK (type IN ('spend', 'reimbursement', 'topup')),
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX idx_vault_members_user ON vault_members(user_id);
CREATE INDEX idx_vault_members_vault ON vault_members(vault_id);
CREATE INDEX idx_purchase_requests_vault ON purchase_requests(vault_id);
CREATE INDEX idx_purchase_requests_user ON purchase_requests(user_id);
CREATE INDEX idx_purchase_requests_status ON purchase_requests(status);
CREATE INDEX idx_votes_request ON votes(request_id);
CREATE INDEX idx_transactions_vault ON transactions(vault_id);
CREATE INDEX idx_transactions_type ON transactions(type);
