"use client";

export function LogoutButton() {
  return (
    <button
      type="button"
      className="text-left text-sm text-ink-2 hover:text-ink"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/";
      }}
    >
      Log out
    </button>
  );
}
