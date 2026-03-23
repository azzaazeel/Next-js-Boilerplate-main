'use client';

import { useState } from 'react';
import { useRouter } from '@/libs/I18nNavigation';

type SavedViewCreateFormLabels = {
  name_label: string;
  page_type_label: string;
  query_label: string;
  query_placeholder: string;
  submit: string;
  saving: string;
  option_skins: string;
  option_markets: string;
  option_search: string;
};

/**
 * Create a saved filter view (public query string only).
 * @param props
 * @param props.labels
 */
export function SavedViewCreateForm(props: { labels: SavedViewCreateFormLabels }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [pageType, setPageType] = useState<'skins' | 'markets' | 'search'>('skins');
  const [queryString, setQueryString] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/saved-views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, pageType, queryString }),
    });
    setName('');
    setQueryString('');
    setSaving(false);
    router.refresh();
  };

  return (
    <form onSubmit={e => void submit(e)} className="space-y-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div>
        <label htmlFor="saved-view-name" className="block text-sm font-medium text-gray-700">
          {props.labels.name_label}
        </label>
        <input
          id="saved-view-name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-sm"
        />
      </div>
      <div>
        <label htmlFor="saved-view-page" className="block text-sm font-medium text-gray-700">
          {props.labels.page_type_label}
        </label>
        <select
          id="saved-view-page"
          value={pageType}
          onChange={e => setPageType(e.target.value as typeof pageType)}
          className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-sm"
        >
          <option value="skins">{props.labels.option_skins}</option>
          <option value="markets">{props.labels.option_markets}</option>
          <option value="search">{props.labels.option_search}</option>
        </select>
      </div>
      <div>
        <label htmlFor="saved-view-query" className="block text-sm font-medium text-gray-700">
          {props.labels.query_label}
        </label>
        <input
          id="saved-view-query"
          value={queryString}
          onChange={e => setQueryString(e.target.value)}
          placeholder={props.labels.query_placeholder}
          required
          className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 font-mono text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-50"
      >
        {saving ? props.labels.saving : props.labels.submit}
      </button>
    </form>
  );
}
