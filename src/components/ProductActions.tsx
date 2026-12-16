"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Maker-side actions: pay / upgrade, delete. */
export function ProductActions({ id, canPay, canEdit, payLabel }: { id: string; canPay: boolean; canEdit: boolean; payLabel: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function pay() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/products/${id}/checkout`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (data.checkoutUrl) window.location.href = data.checkoutUrl;
    else {
      setError(data.error || "Payment could not be started");
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setBusy(true);
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else setError((await res.json().catch(() => ({}))).error || "Could not delete");
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canPay && (
        <button type="button" onClick={pay} disabled={busy} className="btn-accent h-8 px-3">
          {payLabel}
        </button>
      )}
      {canEdit && <a href={`/dashboard/products/${id}/edit`} className="btn-quiet h-8 px-3">Edit</a>}
      <button type="button" onClick={remove} disabled={busy} className="btn h-8 px-3 text-ink-2 hover:text-bad">
        Delete
      </button>
      {error && <p role="alert" className="w-full text-xs text-bad">{error}</p>}
    </div>
  );
}
