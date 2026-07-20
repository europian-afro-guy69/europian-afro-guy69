import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  getDashboardStats,
  getVaults,
  getPurchaseRequests,
  getTransactions,
  getUsers,
  type Vault,
  type PurchaseRequest,
  type Transaction,
} from "~/mock-data";

// ── Server Functions ───────────────────────────────────────────────

const fetchDashboardStats = createServerFn({ method: "GET" }).handler(
  async () => {
    return getDashboardStats();
  },
);

const fetchVaults = createServerFn({ method: "GET" }).handler(async () => {
  return getVaults();
});

const fetchRequests = createServerFn({ method: "GET" }).handler(async () => {
  const requests = await getPurchaseRequests();
  const users = await getUsers();
  const userMap = new Map(users.map((u) => [u.id, u]));
  return requests.map((r) => ({
    ...r,
    user_name: userMap.get(r.user_id)?.name ?? "Unknown",
    vault_name: "",
  }));
});

const fetchTransactions = createServerFn({ method: "GET" }).handler(
  async () => {
    return getTransactions();
  },
);

// ── Types for display ───────────────────────────────────────────────

type Tab = "dashboard" | "vaults" | "requests" | "activity";

interface DisplayRequest extends PurchaseRequest {
  user_name: string;
  vault_name: string;
}

// ── Route ───────────────────────────────────────────────────────────

export const Route = createFileRoute("/app")({
  loader: async () => {
    const [stats, vaults, requests, transactions] = await Promise.all([
      fetchDashboardStats(),
      fetchVaults(),
      fetchRequests(),
      fetchTransactions(),
    ]);
    return { stats, vaults, requests, transactions };
  },
  component: AppShell,
});

// ── Components ──────────────────────────────────────────────────────

function AppShell() {
  const { stats, vaults, requests, transactions } = Route.useLoaderData();
  const [tab, setTab] = useState<Tab>("dashboard");

  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zm0 9.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zm0 9.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      ),
    },
    {
      id: "vaults",
      label: "My Vaults",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125v-3.75" />
        </svg>
      ),
    },
    {
      id: "requests",
      label: "Requests",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
        </svg>
      ),
    },
    {
      id: "activity",
      label: "Activity",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-shrink-0 border-r border-gray-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-gray-100 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            V
          </div>
          <span className="text-lg font-bold text-gray-900">TeamVault</span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {t.icon}
              {t.label}
              {t.id === "requests" && stats.pendingRequests > 0 && (
                <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                  {stats.pendingRequests}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              AC
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Alice Chen</p>
              <p className="text-xs text-gray-500">alice@teamvault.dev</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile header + main */}
      <div className="flex flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              V
            </div>
            <span className="text-lg font-bold text-gray-900">TeamVault</span>
          </div>
          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Home
          </Link>
        </header>

        {/* Mobile tab bar */}
        <nav className="flex border-b border-gray-200 bg-white lg:hidden">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                tab === t.id
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-500"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        {/* Main content area */}
        <main className="flex-1 overflow-auto p-6">
          {tab === "dashboard" && <DashboardTab stats={stats} vaults={vaults} requests={requests} />}
          {tab === "vaults" && <VaultsTab vaults={vaults} />}
          {tab === "requests" && <RequestsTab requests={requests} />}
          {tab === "activity" && <ActivityTab transactions={transactions} />}
        </main>
      </div>
    </div>
  );
}

// ── Tab Content Components ──────────────────────────────────────────

function DashboardTab({
  stats,
  vaults,
  requests,
}: {
  stats: Awaited<ReturnType<typeof fetchDashboardStats>>;
  vaults: Vault[];
  requests: DisplayRequest[];
}) {
  const statCards = [
    {
      label: "Total Vaults",
      value: stats.totalVaults,
      icon: (
        <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" />
        </svg>
      ),
    },
    {
      label: "Total Spent",
      value: `$${stats.totalSpent.toLocaleString()}`,
      icon: (
        <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Pending Requests",
      value: stats.pendingRequests,
      icon: (
        <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Active Members",
      value: stats.activeMembers,
      icon: (
        <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mt-1 text-gray-600">Overview of your team spending.</p>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent requests */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">
          Recent Requests
        </h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left text-sm font-medium text-gray-500">
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Requested by</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.slice(0, 5).map((r) => (
                <tr key={r.id} className="text-sm">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {r.description}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    ${r.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-6 py-4 text-gray-600">{r.user_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vault overview */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">Your Vaults</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {vaults.map((v) => {
            const pct = Math.round(
              (Number(v.budget_remaining) / Number(v.budget_total)) * 100,
            );
            return (
              <div
                key={v.id}
                className="rounded-xl border border-gray-200 bg-white p-6"
              >
                <h3 className="font-semibold text-gray-900">{v.name}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {v.description}
                </p>
                <div className="mt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      ${Number(v.budget_remaining).toLocaleString()} remaining
                    </span>
                    <span className="text-gray-400">
                      of ${Number(v.budget_total).toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${100 - pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function VaultsTab({ vaults }: { vaults: Vault[] }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Vaults</h1>
          <p className="mt-1 text-gray-600">
            Budget vaults you belong to.
          </p>
        </div>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
          New Vault
        </button>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {vaults.map((v) => {
          const pct = Math.round(
            (Number(v.budget_remaining) / Number(v.budget_total)) * 100,
          );
          return (
            <div
              key={v.id}
              className="rounded-xl border border-gray-200 bg-white p-6 hover:shadow-md transition-shadow"
            >
              <h3 className="font-semibold text-gray-900">{v.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{v.description}</p>
              <div className="mt-6">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-900">
                    ${Number(v.budget_remaining).toLocaleString()}
                  </span>
                  <span className="text-gray-400">
                    of ${Number(v.budget_total).toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${100 - pct}%` }}
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                <span>Auto-approve: &lt;${Number(v.auto_approve_threshold).toFixed(0)}</span>
                <span>Created {new Date(v.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RequestsTab({ requests }: { requests: DisplayRequest[] }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Requests</h1>
          <p className="mt-1 text-gray-600">
            Purchase requests across your vaults.
          </p>
        </div>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
          New Request
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-sm font-medium text-gray-500">
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Requester</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {requests.map((r) => (
              <tr key={r.id} className="text-sm hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">
                  {r.description}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  ${r.amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-gray-600">{r.user_name}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {new Date(r.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActivityTab({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const typeStyles: Record<Transaction["type"], { bg: string; text: string; label: string }> = {
    spend: {
      bg: "bg-red-50",
      text: "text-red-700",
      label: "Spend",
    },
    reimbursement: {
      bg: "bg-green-50",
      text: "text-green-700",
      label: "Reimbursed",
    },
    topup: {
      bg: "bg-blue-50",
      text: "text-blue-700",
      label: "Top-up",
    },
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Activity</h1>
      <p className="mt-1 text-gray-600">
        Full transaction ledger across all vaults.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-sm font-medium text-gray-500">
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx) => {
              const style = typeStyles[tx.type];
              return (
                <tr key={tx.id} className="text-sm hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {tx.description}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    ${Number(tx.amount).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
                    >
                      {style.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(tx.created_at).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Shared Components ───────────────────────────────────────────────

function StatusBadge({ status }: { status: PurchaseRequest["status"] }) {
  const styles: Record<
    PurchaseRequest["status"],
    { bg: string; text: string; label: string }
  > = {
    pending: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      label: "Pending",
    },
    approved: {
      bg: "bg-blue-50",
      text: "text-blue-700",
      label: "Approved",
    },
    rejected: {
      bg: "bg-red-50",
      text: "text-red-700",
      label: "Rejected",
    },
    completed: {
      bg: "bg-green-50",
      text: "text-green-700",
      label: "Completed",
    },
  };

  const s = styles[status];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}
    >
      {s.label}
    </span>
  );
}
