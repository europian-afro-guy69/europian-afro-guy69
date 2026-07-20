// Mock data layer for TeamVault — used when DATABASE_URL is absent.
// Every function mirrors what a real DB query would return, making
// the swap to Postgres trivial: replace the function bodies with
// `sql()` calls and remove this file.

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Vault {
  id: string;
  name: string;
  description: string | null;
  budget_total: number;
  budget_remaining: number;
  auto_approve_threshold: number;
  created_by: string;
  created_at: string;
}

export interface VaultMember {
  vault_id: string;
  user_id: string;
  role: "admin" | "member" | "viewer";
  joined_at: string;
}

export type PurchaseRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed";

export interface PurchaseRequest {
  id: string;
  vault_id: string;
  user_id: string;
  description: string;
  amount: number;
  status: PurchaseRequestStatus;
  receipt_url: string | null;
  created_at: string;
  decided_at: string | null;
}

export interface Vote {
  request_id: string;
  user_id: string;
  vote: "approve" | "reject";
  created_at: string;
}

export interface Transaction {
  id: string;
  vault_id: string;
  request_id: string | null;
  amount: number;
  type: "spend" | "reimbursement" | "topup";
  description: string | null;
  created_at: string;
}

// ── Seed Data ──────────────────────────────────────────────────────

const users: User[] = [
  {
    id: "u-001",
    email: "alice@teamvault.dev",
    name: "Alice Chen",
    avatar_url: null,
    created_at: "2026-06-01T10:00:00Z",
  },
  {
    id: "u-002",
    email: "bob@teamvault.dev",
    name: "Bob Martinez",
    avatar_url: null,
    created_at: "2026-06-02T14:00:00Z",
  },
  {
    id: "u-003",
    email: "carol@teamvault.dev",
    name: "Carol Nguyen",
    avatar_url: null,
    created_at: "2026-06-03T09:30:00Z",
  },
];

const vaults: Vault[] = [
  {
    id: "v-001",
    name: "Marketing Team Budget",
    description: "Discretionary spending for the marketing team — lunches, events, and supplies.",
    budget_total: 5000,
    budget_remaining: 3825.5,
    auto_approve_threshold: 100,
    created_by: "u-001",
    created_at: "2026-06-10T08:00:00Z",
  },
  {
    id: "v-002",
    name: "Engineering Swag Fund",
    description: "Stickers, t-shirts, and conference giveaways.",
    budget_total: 2000,
    budget_remaining: 1450,
    auto_approve_threshold: 50,
    created_by: "u-002",
    created_at: "2026-06-15T12:00:00Z",
  },
];

const vaultMembers: VaultMember[] = [
  { vault_id: "v-001", user_id: "u-001", role: "admin", joined_at: "2026-06-10T08:00:00Z" },
  { vault_id: "v-001", user_id: "u-002", role: "member", joined_at: "2026-06-10T09:00:00Z" },
  { vault_id: "v-001", user_id: "u-003", role: "member", joined_at: "2026-06-11T10:00:00Z" },
  { vault_id: "v-002", user_id: "u-002", role: "admin", joined_at: "2026-06-15T12:00:00Z" },
  { vault_id: "v-002", user_id: "u-001", role: "member", joined_at: "2026-06-15T13:00:00Z" },
];

const purchaseRequests: PurchaseRequest[] = [
  {
    id: "pr-001",
    vault_id: "v-001",
    user_id: "u-001",
    description: "Team lunch at Blue Sushi — celebrating Q2 results",
    amount: 145.5,
    status: "approved",
    receipt_url: null,
    created_at: "2026-07-01T12:00:00Z",
    decided_at: "2026-07-01T14:30:00Z",
  },
  {
    id: "pr-002",
    vault_id: "v-001",
    user_id: "u-002",
    description: "Canva Pro subscription (monthly)",
    amount: 12.99,
    status: "completed",
    receipt_url: null,
    created_at: "2026-07-03T09:00:00Z",
    decided_at: "2026-07-03T09:01:00Z",
  },
  {
    id: "pr-003",
    vault_id: "v-001",
    user_id: "u-003",
    description: "Conference booth banner printing",
    amount: 350,
    status: "pending",
    receipt_url: null,
    created_at: "2026-07-15T10:00:00Z",
    decided_at: null,
  },
  {
    id: "pr-004",
    vault_id: "v-002",
    user_id: "u-002",
    description: "Sticker order (500pcs die-cut)",
    amount: 180,
    status: "approved",
    receipt_url: null,
    created_at: "2026-07-10T08:00:00Z",
    decided_at: "2026-07-11T10:00:00Z",
  },
  {
    id: "pr-005",
    vault_id: "v-001",
    user_id: "u-001",
    description: "Office snacks restock",
    amount: 45,
    status: "rejected",
    receipt_url: null,
    created_at: "2026-07-12T16:00:00Z",
    decided_at: "2026-07-13T09:00:00Z",
  },
];

const votes: Vote[] = [
  { request_id: "pr-003", user_id: "u-001", vote: "approve", created_at: "2026-07-15T11:00:00Z" },
  { request_id: "pr-003", user_id: "u-002", vote: "approve", created_at: "2026-07-15T12:00:00Z" },
  { request_id: "pr-004", user_id: "u-001", vote: "approve", created_at: "2026-07-11T09:00:00Z" },
  { request_id: "pr-004", user_id: "u-002", vote: "approve", created_at: "2026-07-11T10:00:00Z" },
  { request_id: "pr-005", user_id: "u-002", vote: "reject", created_at: "2026-07-13T08:00:00Z" },
  { request_id: "pr-005", user_id: "u-003", vote: "reject", created_at: "2026-07-13T09:00:00Z" },
];

const transactions: Transaction[] = [
  {
    id: "tx-001",
    vault_id: "v-001",
    request_id: "pr-001",
    amount: 145.5,
    type: "spend",
    description: "Team lunch at Blue Sushi",
    created_at: "2026-07-01T14:30:00Z",
  },
  {
    id: "tx-002",
    vault_id: "v-001",
    request_id: "pr-002",
    amount: 12.99,
    type: "spend",
    description: "Canva Pro subscription",
    created_at: "2026-07-03T09:01:00Z",
  },
  {
    id: "tx-003",
    vault_id: "v-001",
    request_id: "pr-002",
    amount: 12.99,
    type: "reimbursement",
    description: "Reimbursed Bob for Canva Pro",
    created_at: "2026-07-05T10:00:00Z",
  },
  {
    id: "tx-004",
    vault_id: "v-001",
    request_id: "pr-001",
    amount: 145.5,
    type: "reimbursement",
    description: "Reimbursed Alice for team lunch",
    created_at: "2026-07-02T08:00:00Z",
  },
  {
    id: "tx-005",
    vault_id: "v-002",
    request_id: "pr-004",
    amount: 180,
    type: "spend",
    description: "Sticker order (500pcs)",
    created_at: "2026-07-11T10:00:00Z",
  },
  {
    id: "tx-006",
    vault_id: "v-001",
    request_id: null,
    amount: 5000,
    type: "topup",
    description: "Initial budget allocation",
    created_at: "2026-06-10T08:00:00Z",
  },
];

// ── Query Helpers (mirror real DB queries) ─────────────────────────

function delay(): Promise<void> {
  return new Promise((r) => setTimeout(r, 50));
}

export async function getVaults(): Promise<Vault[]> {
  await delay();
  return [...vaults];
}

export async function getVault(id: string): Promise<Vault | null> {
  await delay();
  return vaults.find((v) => v.id === id) ?? null;
}

export async function getVaultMembers(vaultId: string): Promise<VaultMember[]> {
  await delay();
  return vaultMembers.filter((m) => m.vault_id === vaultId);
}

export async function getPurchaseRequests(
  vaultId?: string,
): Promise<PurchaseRequest[]> {
  await delay();
  let result = [...purchaseRequests];
  if (vaultId) {
    result = result.filter((r) => r.vault_id === vaultId);
  }
  return result.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function getTransactions(
  vaultId?: string,
): Promise<Transaction[]> {
  await delay();
  let result = [...transactions];
  if (vaultId) {
    result = result.filter((t) => t.vault_id === vaultId);
  }
  return result.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function getUsers(): Promise<User[]> {
  await delay();
  return [...users];
}

export async function getUser(id: string): Promise<User | null> {
  await delay();
  return users.find((u) => u.id === id) ?? null;
}

export async function getVotes(
  requestId: string,
): Promise<Vote[]> {
  await delay();
  return votes.filter((v) => v.request_id === requestId);
}

// ── Stats helper ───────────────────────────────────────────────────

export async function getDashboardStats(): Promise<{
  totalVaults: number;
  totalSpent: number;
  pendingRequests: number;
  activeMembers: number;
}> {
  await delay();
  const spent = transactions
    .filter((t) => t.type === "spend")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const pending = purchaseRequests.filter(
    (r) => r.status === "pending",
  ).length;
  return {
    totalVaults: vaults.length,
    totalSpent: spent,
    pendingRequests: pending,
    activeMembers: users.length,
  };
}
