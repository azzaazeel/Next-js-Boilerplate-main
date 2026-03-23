'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

/**
 * Remove a saved view.
 * @param props
 * @param props.viewId
 * @param props.label
 * @param props.busyLabel
 */
export function DeleteSavedViewButton(props: {
  viewId: number;
  label: string;
  busyLabel: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    await fetch(`/api/saved-views/${props.viewId}`, { method: 'DELETE' });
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
      className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800 disabled:opacity-50"
    >
      {busy ? props.busyLabel : props.label}
    </button>
  );
}
