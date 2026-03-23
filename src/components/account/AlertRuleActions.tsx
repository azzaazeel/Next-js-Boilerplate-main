'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

type AlertRuleActionsLabels = {
  enable: string;
  disable: string;
  delete_rule: string;
  busy: string;
};

/**
 * Toggle or delete an alert rule (account alerts page).
 * @param props
 * @param props.ruleId
 * @param props.initialEnabled
 * @param props.labels
 */
export function AlertRuleActions(props: {
  ruleId: number;
  initialEnabled: boolean;
  labels: AlertRuleActionsLabels;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(props.initialEnabled);
  const [busy, setBusy] = useState(false);

  const patchEnabled = async (next: boolean) => {
    setBusy(true);
    await fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: props.ruleId, isEnabled: next }),
    });
    setEnabled(next);
    setBusy(false);
    router.refresh();
  };

  const remove = async () => {
    setBusy(true);
    await fetch(`/api/alerts/${props.ruleId}`, { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          void patchEnabled(!enabled);
        }}
        className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-800 disabled:opacity-50"
      >
        {busy ? props.labels.busy : enabled ? props.labels.disable : props.labels.enable}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          void remove();
        }}
        className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800 disabled:opacity-50"
      >
        {busy ? props.labels.busy : props.labels.delete_rule}
      </button>
    </div>
  );
}
