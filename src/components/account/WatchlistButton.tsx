'use client';

import { SignedIn, SignedOut } from '@clerk/nextjs';
import { useState } from 'react';
import { Link } from '@/libs/I18nNavigation';

type WatchlistButtonLabels = {
  add: string;
  watching: string;
  sign_in_hint: string;
};

type WatchlistButtonProps = {
  entityType: 'skin' | 'variant';
  entitySlug: string;
  initialActive: boolean;
  labels: WatchlistButtonLabels;
  signInHref: string;
};

/**
 * Toggle watchlist via `/api/watchlist` (P14 / R14).
 * @param props
 */
export function WatchlistButton(props: WatchlistButtonProps) {
  const [active, setActive] = useState(props.initialActive);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      if (active) {
        await fetch('/api/watchlist', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entityType: props.entityType,
            entitySlug: props.entitySlug,
          }),
        });
        setActive(false);
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entityType: props.entityType,
            entitySlug: props.entitySlug,
          }),
        });
        setActive(true);
      }
    } finally {
      setLoading(false);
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
        <button
          type="button"
          onClick={() => {
            void toggle();
          }}
          disabled={loading}
          className="rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-50"
        >
          {active ? props.labels.watching : props.labels.add}
        </button>
      </SignedIn>
    </>
  );
}
