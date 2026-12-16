"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminProductActions({ id, canApprove }: { id: string; canApprove: boolean }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function act(action: "approve" | "reject" | "delete") {
    let reason: string | null = null;
    if (action === "reject") {
      reason = prompt("Reason shown to the maker");
      if (!reason?.trim()) return;
    }
    if (action === "delete" && !confirm("Delete this product permanently?")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) alert((await res.json().catch(() => ({}))).error || "Failed");
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canApprove && (
        <button type="button" disabled={busy} onClick={() => act("approve")} className="btn-primary h-8 px-3">Approve</button>
      )}
      {canApprove && (
        <button type="button" disabled={busy} onClick={() => act("reject")} className="btn-quiet h-8 px-3">Reject</button>
      )}
      <button type="button" disabled={busy} onClick={() => act("delete")} className="btn h-8 px-3 text-ink-2 hover:text-bad">Delete</button>
    </div>
  );
}

export function RoleToggle({ id, role }: { id: string; role: "USER" | "ADMIN" }) {
  const router = useRouter();
  const next = role === "ADMIN" ? "USER" : "ADMIN";
  return (
    <button
      type="button"
      className="btn-quiet h-8 px-3"
      onClick={async () => {
        if (!confirm(`Make this user ${next === "ADMIN" ? "an admin" : "a regular user"}?`)) return;
        const res = await fetch(`/api/admin/users/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: next }) });
        if (!res.ok) alert((await res.json().catch(() => ({}))).error || "Failed");
        router.refresh();
      }}
    >
      {next === "ADMIN" ? "Make admin" : "Remove admin"}
    </button>
  );
}
