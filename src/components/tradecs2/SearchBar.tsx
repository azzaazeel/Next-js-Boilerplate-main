'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useRef } from 'react';

/**
 * Hero search bar; submits to /search with q param.
 * @param props
 * @param props.placeholder
 * @param props.defaultValue
 * @param props.className
 */
export function SearchBar(props: {
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}) {
  const t = useTranslations('SearchBar');
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const q = inputRef.current?.value?.trim();
      if (q) {
        router.push(`/search?q=${encodeURIComponent(q)}`);
      } else {
        router.push('/search');
      }
    },
    [router],
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={props.className}
      role="search"
      aria-label={t('aria_label')}
    >
      <div className="flex gap-2 rounded-lg border border-gray-300 bg-white shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-1">
        <input
          ref={inputRef}
          type="search"
          name="q"
          defaultValue={props.defaultValue}
          placeholder={props.placeholder ?? t('placeholder')}
          className="min-w-0 flex-1 rounded-l-lg border-0 px-4 py-3 text-gray-900 placeholder-gray-500 focus:ring-0 focus:outline-none"
          autoComplete="off"
        />
        <button
          type="submit"
          className="rounded-r-lg bg-gray-800 px-4 py-3 font-medium text-white hover:bg-gray-700"
        >
          {t('submit')}
        </button>
      </div>
    </form>
  );
}
