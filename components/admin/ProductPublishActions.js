"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { readApiError } from "@/lib/apiError";

/* publish / unpublish straight from the list */
export function PublishToggle({ id, published }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !published }),
      });
      if (!res.ok) alert((await readApiError(res)).error);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      title={published ? "Visible on website — click to unpublish" : "Hidden (URL only) — click to publish"}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-medium transition-opacity disabled:opacity-50 ${
        published ? "bg-emerald-50 text-emerald-700" : "bg-black/[0.06] text-[#6B6B6B]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${published ? "bg-emerald-500" : "bg-[#9A9A9A]"}`} />
      {published ? "Published" : "Unpublished"}
    </button>
  );
}

/* SEO duplicate page — creates an unpublished copy, then opens its edit page */
export function DuplicateProductButton({ id, className = "" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function duplicate() {
    setBusy(true);
    try {
      const res = await fetch(`/api/products/${id}/duplicate`, { method: "POST" });
      if (!res.ok) {
        alert((await readApiError(res)).error);
        return;
      }
      const copy = await res.json();
      router.push(`/admin/products/${copy._id}/edit`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={duplicate} disabled={busy} className={`disabled:opacity-50 ${className}`}>
      {busy ? "Copying..." : "Duplicate"}
    </button>
  );
}
