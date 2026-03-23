'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Result = {
  jobRunId: number;
  createdIssues: number;
  missingAggregates: number;
  missingTrends: number;
};

type RunState
  = | { status: 'idle' }
    | { status: 'running' }
    | { status: 'success'; result: Result }
    | { status: 'error'; message: string };

export function RunDataIntegrityChecksButton() {
  const t = useTranslations('AdminDataIntegrityPage');
  const router = useRouter();
  const [state, setState] = useState<RunState>({ status: 'idle' });

  const onRun = async () => {
    if (state.status === 'running') {
      return;
    }
    setState({ status: 'running' });

    try {
      const res = await fetch('/api/admin/data-integrity/run', {
        method: 'POST',
      });

      if (!res.ok) {
        const json: unknown = await res.json().catch(() => null);
        const message = (json && typeof json === 'object' && 'error' in json)
          ? String((json as Record<string, unknown>).error)
          : t('run_error_generic');
        setState({ status: 'error', message });
        return;
      }

      const json: unknown = await res.json();
      if (!json || typeof json !== 'object' || !('result' in json)) {
        setState({ status: 'error', message: t('run_error_generic') });
        return;
      }

      const result = (json as { result: Result }).result;
      setState({ status: 'success', result });
      router.refresh();
    } catch (e) {
      setState({
        status: 'error',
        message: e instanceof Error ? e.message : t('run_error_generic'),
      });
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onRun}
        disabled={state.status === 'running'}
        className="inline-flex items-center justify-center rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-60"
      >
        {state.status === 'running' ? t('run_busy') : t('run_button')}
      </button>

      {state.status === 'success' && (
        <p className="text-sm text-green-700">
          {t('run_success', { createdIssues: state.result.createdIssues })}
        </p>
      )}

      {state.status === 'error' && (
        <p className="text-sm text-red-700">{state.message}</p>
      )}
    </div>
  );
}
