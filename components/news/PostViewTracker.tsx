'use client';

import { readStoredConsent } from '@/lib/consent';
import { useEffect } from 'react';

export function PostViewTracker({ postId }: { postId: number }) {
  useEffect(() => {
    if(!readStoredConsent()?.analytics)return;
    const source=new URLSearchParams(window.location.search).get('utm_source') || '';
    const catalog=['instagram','facebook','whatsapp'].includes(source)?source:'';
    void fetch(`/api/posts/${postId}/view`, {
      method: 'POST',
      referrerPolicy:'no-referrer',
      headers:{'x-lvr-analytics':'yes','x-lvr-source':catalog},
      cache: 'no-store',
      keepalive: true
    }).catch(() => null);
  }, [postId]);

  return null;
}
