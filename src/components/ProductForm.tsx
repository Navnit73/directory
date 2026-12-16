"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { CATEGORIES, PLATFORMS, PRICING } from "@/lib/catalog";
import { cld } from "@/lib/image";

export type Slot = { key: string; label: string; left: number };
export type ProductValues = {
  name: string;
  tagline: string;
  description: string;
  websiteUrl: string;
  logoUrl: string;
  screenshots: string[];
  categorySlug: string;
  tags: string[];
  platforms: string[];
  pricing: string;
};

type Props = {
  mode: "create" | "edit";
  productId?: string;
  initial?: ProductValues;
  slots: Slot[]; // empty = no date needed
  instantPriceLabel: string;
};

const MAX_BYTES = 5 * 1024 * 1024;

async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 5 MB");
  const signRes = await fetch("/api/uploads/sign", { method: "POST" });
  const sig = await signRes.json();
  if (!signRes.ok) throw new Error(sig.error || "Upload is unavailable");
  const fd = new FormData();
  fd.append("file", file);
  for (const k of ["timestamp", "signature", "folder", "allowed_formats"]) fd.append(k, String(sig[k]));
  fd.append("api_key", sig.apiKey);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Upload failed");
  return data.secure_url as string;
}

export function ProductForm({ mode, productId, initial, slots, instantPriceLabel }: Props) {
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [shots, setShots] = useState<string[]>(initial?.screenshots ?? []);
  const [launchType, setLaunchType] = useState<"FREE" | "PAID">("FREE");
  const [uploading, setUploading] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFiles(files: FileList | null, target: "logo" | "shots") {
    if (!files?.length) return;
    setError("");
    const list = target === "logo" ? [files[0]] : Array.from(files).slice(0, 6 - shots.length);
    setUploading((n) => n + list.length);
    for (const f of list) {
      try {
        const url = await uploadImage(f);
        if (target === "logo") setLogoUrl(url);
        else setShots((s) => [...s, url].slice(0, 6));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get("name"),
      tagline: fd.get("tagline"),
      description: fd.get("description"),
      websiteUrl: fd.get("websiteUrl"),
      categorySlug: fd.get("categorySlug"),
      pricing: fd.get("pricing"),
      platforms: fd.getAll("platforms"),
      tags: String(fd.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean),
      logoUrl,
      screenshots: shots,
      launchType,
      launchDate: fd.get("launchDate"),
    };
    setBusy(true);
    setError("");
    const res = await fetch(mode === "create" ? "/api/products" : `/api/products/${productId}`, {
      method: mode === "create" ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    // Saved but checkout failed: continue from the dashboard rather than resubmitting a duplicate.
    if (res.ok || data.id) {
      window.location.href = res.ok ? "/dashboard?saved=1" : "/dashboard";
      return;
    }
    setError(data.error || "Something went wrong");
    setBusy(false);
  }

  const showLaunch = mode === "create" || slots.length > 0;
  const v = initial;

  return (
    <form onSubmit={submit} className="space-y-10">
      <Section title="Product">
        <Field label="Name" id="name">
          <input className="input" id="name" name="name" required minLength={2} maxLength={60} defaultValue={v?.name} />
        </Field>
        <Field label="Tagline" id="tagline" hint="One line on what it does, 10 to 90 characters">
          <input className="input" id="tagline" name="tagline" required minLength={10} maxLength={90} defaultValue={v?.tagline} />
        </Field>
        <Field label="Description" id="description" hint="Who it is for and what makes it different, 50 to 3000 characters">
          <textarea className="input h-40 py-2 leading-relaxed" id="description" name="description" required minLength={50} maxLength={3000} defaultValue={v?.description} />
        </Field>
        <Field label="Website" id="websiteUrl">
          <input className="input" id="websiteUrl" name="websiteUrl" required placeholder="https://" defaultValue={v?.websiteUrl} />
        </Field>
      </Section>

      <Section title="Images">
        <div>
          <span className="label">Logo</span>
          <div className="flex items-center gap-4">
            {logoUrl ? (
              <img src={cld(logoUrl, "w_128,h_128,c_fill")} alt="Logo preview" className="size-16 rounded border border-line object-cover" />
            ) : (
              <div className="size-16 rounded border border-dashed border-line-strong bg-raised" />
            )}
            <label className="btn-quiet cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember">
              {logoUrl ? "Replace" : "Upload logo"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { addFiles(e.target.files, "logo"); e.target.value = ""; }} />
            </label>
          </div>
          <p className="hint">Square, at least 256 × 256, under 5 MB</p>
        </div>
        <div>
          <span className="label">Screenshots</span>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shots.map((s, i) => (
              <div key={s} className="relative aspect-[16/10] overflow-hidden rounded border border-line bg-raised">
                <img src={cld(s, "w_480,h_300,c_fill")} alt={`Screenshot ${i + 1}`} className="size-full object-cover" />
                <button type="button" aria-label="Remove screenshot" onClick={() => setShots(shots.filter((x) => x !== s))} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded bg-ink/80 text-white hover:bg-ink">
                  <X size={14} strokeWidth={2} />
                </button>
              </div>
            ))}
            {shots.length < 6 && (
              <label className="flex aspect-[16/10] cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember flex-col items-center justify-center gap-1 rounded border border-dashed border-line-strong text-sm text-ink-2 hover:bg-raised">
                <ImagePlus size={18} strokeWidth={1.5} />
                Add screenshots
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files, "shots"); e.target.value = ""; }} />
              </label>
            )}
          </div>
          <p className="hint">1 to 6 images. The first one is used for social previews</p>
        </div>
        {uploading > 0 && <p className="stamp">Uploading {uploading}…</p>}
      </Section>

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" id="categorySlug">
            <select className="input" id="categorySlug" name="categorySlug" required defaultValue={v?.categorySlug ?? ""}>
              <option value="" disabled>Choose</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Pricing" id="pricing">
            <select className="input" id="pricing" name="pricing" required defaultValue={v?.pricing ?? ""}>
              <option value="" disabled>Choose</option>
              {PRICING.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Field>
        </div>
        <fieldset>
          <legend className="label">Platforms</legend>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <label key={p.value} className="flex h-9 cursor-pointer items-center gap-2 rounded border border-line-strong bg-card px-3 text-sm has-[:checked]:border-ink has-[:checked]:bg-raised">
                <input type="checkbox" name="platforms" value={p.value} defaultChecked={v?.platforms.includes(p.value)} className="accent-ink" />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Tags" id="tags" hint="Up to 5, separated by commas, like menu-bar, clipboard">
          <input className="input" id="tags" name="tags" defaultValue={v?.tags.join(", ")} />
        </Field>
      </Section>

      {showLaunch && (
        <Section title={mode === "create" ? "Launch" : "New launch day"}>
          {mode === "create" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["FREE", "Free launch", "Book a day at least 30 days out. Needs a dofollow link to us in your site footer", "Free"],
                  ["PAID", "Instant launch", "Reviewed first, live the day it is approved", instantPriceLabel],
                ] as const
              ).map(([value, title, text, price]) => (
                <label key={value} className={`cursor-pointer rounded border p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember ${launchType === value ? "border-ink bg-card" : "border-line-strong hover:bg-raised"}`}>
                  <input type="radio" name="launchType" value={value} checked={launchType === value} onChange={() => setLaunchType(value)} className="sr-only" />
                  <span className="flex items-baseline justify-between font-medium">
                    {title} <span className="stamp">{price}</span>
                  </span>
                  <span className="mt-1 block text-sm text-ink-2">{text}</span>
                </label>
              ))}
            </div>
          )}
          {launchType === "FREE" && slots.length > 0 && (
            <Field label="Launch day" id="launchDate" hint="Launches go live at 00:00 UTC">
              <select className="input" id="launchDate" name="launchDate" required defaultValue={slots.find((s) => s.left > 0)?.key}>
                {slots.map((s) => (
                  <option key={s.key} value={s.key} disabled={s.left <= 0}>
                    {s.label}: {s.left > 0 ? `${s.left} ${s.left === 1 ? "slot" : "slots"} left` : "full"}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </Section>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
        <button className="btn-primary h-10 px-6" disabled={busy || uploading > 0}>
          {busy ? "Saving" : mode === "edit" ? (slots.length ? "Save and resubmit" : "Save changes") : launchType === "PAID" ? "Continue to payment" : "Submit for review"}
        </button>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 md:grid-cols-[180px_1fr] md:gap-8">
      <h2 className="font-medium">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
