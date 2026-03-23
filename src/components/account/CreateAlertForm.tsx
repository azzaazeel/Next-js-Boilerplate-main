'use client';

import { SignedIn, SignedOut } from '@clerk/nextjs';
import { useState } from 'react';
import { Link } from '@/libs/I18nNavigation';

type CreateAlertFormLabels = {
  title: string;
  rule_price_below: string;
  rule_spread_above: string;
  rule_change7d_above: string;
  threshold_placeholder: string;
  save: string;
  saving: string;
  sign_in_hint: string;
};

type CreateAlertFormProps = {
  entitySlug: string;
  labels: CreateAlertFormLabels;
  signInHref: string;
};

/**
 * Inline alert rule creator for a variant (P14 / R14).
 * @param props
 */
export function CreateAlertForm(props: CreateAlertFormProps) {
  const [ruleType, setRuleType] = useState('price_below');
  const [thresholdValue, setThresholdValue] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'variant',
          entitySlug: props.entitySlug,
          ruleType,
          thresholdValue,
        }),
      });
      setThresholdValue('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SignedOut>
        <Link
          href={props.signInHref}
          className="text-sm font-medium text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline"
        >
          {props.labels.sign_in_hint}
        </Link>
      </SignedOut>
      <SignedIn>
        <form onSubmit={e => void submit(e)} className="space-y-3 rounded-2xl border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900">{props.labels.title}</h4>
          <select
            value={ruleType}
            onChange={e => setRuleType(e.target.value)}
            className="h-10 w-full rounded-xl border border-gray-200 px-3 text-sm"
          >
            <option value="price_below">{props.labels.rule_price_below}</option>
            <option value="spread_above">{props.labels.rule_spread_above}</option>
            <option value="change7d_above">{props.labels.rule_change7d_above}</option>
          </select>
          <input
            value={thresholdValue}
            onChange={e => setThresholdValue(e.target.value)}
            placeholder={props.labels.threshold_placeholder}
            className="h-10 w-full rounded-xl border border-gray-200 px-3 text-sm"
            inputMode="decimal"
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-50"
          >
            {saving ? props.labels.saving : props.labels.save}
          </button>
        </form>
      </SignedIn>
    </>
  );
}
