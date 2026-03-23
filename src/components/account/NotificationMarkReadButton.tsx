'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

/**
 * Mark one notification read via `/api/notifications`.
 * @param props
 * @param props.notificationId
 * @param props.label
 * @param props.busyLabel
 */
export function NotificationMarkReadButton(props: {
  notificationId: number;
  label: string;
  busyLabel: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const markRead = async () => {
    setBusy(true);
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: props.notificationId, isRead: true }),
    });
    setBusy(false);
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        void markRead();
      }}
      className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-800 disabled:opacity-50"
    >
      {busy ? props.busyLabel : props.label}
    </button>
  );
}
