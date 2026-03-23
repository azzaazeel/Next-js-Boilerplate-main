'use client';

import type { SearchGroupedView } from '@/features/search/search-mapper';
import type { SearchResultItem } from '@/features/search/search-types';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/libs/I18nNavigation';

type SearchAutocompleteLabels = {
  placeholder: string;
  submit: string;
  aria_label: string;
  loading: string;
  top: string;
  group_skin: string;
  group_market: string;
  group_collection: string;
  group_article: string;
};

const DEBOUNCE_MS = 280;

const groupHeading = (
  type: SearchResultItem['type'],
  labels: SearchAutocompleteLabels,
) => {
  switch (type) {
    case 'skin':
      return labels.group_skin;
    case 'market':
      return labels.group_market;
    case 'collection':
      return labels.group_collection;
    case 'article':
      return labels.group_article;
    default:
      return type;
  }
};

const itemHref = (item: SearchResultItem) => {
  if (item.type === 'skin') {
    return `/skins/${item.slug}`;
  }
  if (item.type === 'market') {
    return `/markets/${item.slug}`;
  }
  if (item.type === 'collection') {
    return `/collections/${item.slug}`;
  }
  return `/blog/${item.slug}`;
};

/**
 * Debounced fetch to `/api/search` with grouped JSON (P13 #10).
 * @param props
 * @param props.defaultValue
 * @param props.labels
 */
export function SearchAutocomplete(props: {
  defaultValue?: string;
  labels: SearchAutocompleteLabels;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [grouped, setGrouped] = useState<SearchGroupedView | null>(null);

  const fetchGrouped = useCallback(async (q: string) => {
    if (q.length < 2) {
      setGrouped(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(q)}&grouped=1`,
      );
      if (!res.ok) {
        setGrouped(null);
        return;
      }
      const data = (await res.json()) as SearchGroupedView;
      setGrouped(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    const onInput = () => {
      const q = input.value.trim();
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        void fetchGrouped(q);
      }, DEBOUNCE_MS);
    };

    input.addEventListener('input', onInput);
    return () => {
      input.removeEventListener('input', onInput);
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [fetchGrouped]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const q = inputRef.current?.value?.trim() ?? '';
      setOpen(false);
      if (q) {
        router.push(`/search?q=${encodeURIComponent(q)}`);
      } else {
        router.push('/search');
      }
    },
    [router],
  );

  const flatPreview = (): SearchResultItem[] => {
    if (!grouped) {
      return [];
    }
    const out: SearchResultItem[] = [];
    if (grouped.topResult) {
      out.push(grouped.topResult);
    }
    for (const g of grouped.groups) {
      for (const item of g.items) {
        if (
          grouped.topResult
          && grouped.topResult.type === item.type
          && grouped.topResult.slug === item.slug
        ) {
          continue;
        }
        out.push(item);
        if (out.length >= 10) {
          return out;
        }
      }
    }
    return out.slice(0, 10);
  };

  const preview = flatPreview();

  return (
    <div className="relative">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={props.labels.aria_label}
      >
        <div className="flex gap-2 rounded-lg border border-gray-300 bg-white shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-1">
          <input
            ref={inputRef}
            type="search"
            name="q"
            defaultValue={props.defaultValue}
            placeholder={props.labels.placeholder}
            className="min-w-0 flex-1 rounded-l-lg border-0 px-4 py-3 text-gray-900 placeholder-gray-500 focus:ring-0 focus:outline-none"
            autoComplete="off"
            onFocus={() => setOpen(true)}
            onBlur={() => {
              setTimeout(() => setOpen(false), 150);
            }}
          />
          <button
            type="submit"
            className="rounded-r-lg bg-gray-800 px-4 py-3 font-medium text-white hover:bg-gray-700"
          >
            {props.labels.submit}
          </button>
        </div>
      </form>

      {open && inputRef.current && inputRef.current.value.trim().length >= 2
        ? (
            <div className="absolute z-50 mt-2 max-h-96 w-full overflow-auto rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
              {loading
                ? (
                    <p className="px-4 py-2 text-sm text-gray-500">
                      {props.labels.loading}
                    </p>
                  )
                : preview.length === 0
                  ? null
                  : (
                      <div className="space-y-3 px-2">
                        {grouped?.topResult
                          ? (
                              <div>
                                <div className="px-2 text-xs font-semibold text-gray-400 uppercase">
                                  {props.labels.top}
                                </div>
                                <Link
                                  href={itemHref(grouped.topResult)}
                                  className="block truncate rounded-lg px-2 py-2 text-sm hover:bg-gray-50"
                                >
                                  {grouped.topResult.title}
                                </Link>
                              </div>
                            )
                          : null}
                        {grouped?.groups.map(group => (
                          <div key={group.type}>
                            <div className="px-2 text-xs font-semibold text-gray-400 uppercase">
                              {groupHeading(group.type, props.labels)}
                            </div>
                            <ul>
                              {group.items.slice(0, 4).map(item => (
                                <li key={`${item.type}-${item.slug}`}>
                                  <Link
                                    href={itemHref(item)}
                                    className="block truncate rounded-lg px-2 py-2 text-sm hover:bg-gray-50"
                                  >
                                    {item.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
            </div>
          )
        : null}
    </div>
  );
}
