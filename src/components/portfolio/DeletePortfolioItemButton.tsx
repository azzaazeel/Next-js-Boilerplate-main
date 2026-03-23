'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

/** Removes one holding via `DELETE /api/portfolio/items`. */
export function DeletePortfolioItemButton(props: {
  variantSlug: string;
  label: string;
  busyLabel: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    await fetch('/api/portfolio/items', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variantSlug: props.variantSlug }),
    });
    setBusy(false);
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        void remove();
      }}
      className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-800 disabled:opacity-50"
    >
      {busy ? props.busyLabel : props.label}
    </button>
  );
}
