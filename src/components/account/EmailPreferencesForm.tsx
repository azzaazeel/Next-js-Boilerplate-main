'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

type EmailPreferencesInitial = {
  alertsEnabled: boolean;
  dailyDigestEnabled: boolean;
  weeklyDigestEnabled: boolean;
  timezone: string;
};

type EmailPreferencesLabels = {
  alerts_enabled: string;
  daily_digest: string;
  weekly_digest: string;
  timezone: string;
  save: string;
  saving: string;
};

/**
 * Toggle email preferences (P16).
 * @param props
 * @param props.initial
 * @param props.labels
 */
export function EmailPreferencesForm(props: {
  initial: EmailPreferencesInitial;
  labels: EmailPreferencesLabels;
}) {
  const router = useRouter();
  const [alertsEnabled, setAlertsEnabled] = useState(props.initial.alertsEnabled);
  const [dailyDigestEnabled, setDailyDigestEnabled] = useState(
    props.initial.dailyDigestEnabled,
  );
  const [weeklyDigestEnabled, setWeeklyDigestEnabled] = useState(
    props.initial.weeklyDigestEnabled,
  );
  const [timezone, setTimezone] = useState(props.initial.timezone);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch('/api/account/email-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertsEnabled,
          dailyDigestEnabled,
          weeklyDigestEnabled,
          timezone,
        }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={e => void submit(e)}
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5"
    >
      <label className="flex items-center gap-3 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={alertsEnabled}
          onChange={e => setAlertsEnabled(e.target.checked)}
        />
        {props.labels.alerts_enabled}
      </label>

      <label className="flex items-center gap-3 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={dailyDigestEnabled}
          onChange={e => setDailyDigestEnabled(e.target.checked)}
        />
        {props.labels.daily_digest}
      </label>

      <label className="flex items-center gap-3 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={weeklyDigestEnabled}
          onChange={e => setWeeklyDigestEnabled(e.target.checked)}
        />
        {props.labels.weekly_digest}
      </label>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          {props.labels.timezone}
        </label>
        <input
          value={timezone}
          onChange={e => setTimezone(e.target.value)}
          className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-50"
      >
        {saving ? props.labels.saving : props.labels.save}
      </button>
    </form>
  );
}
