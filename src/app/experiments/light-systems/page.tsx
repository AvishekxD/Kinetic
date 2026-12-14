'use client';

import { useRouter } from 'next/navigation';
import { LightSystemsSubPage } from '@/components/experiments/LightSystemsShowcase';

export default function LightSystemsPage() {
  const router = useRouter();

  return (
    <LightSystemsSubPage
      onBackToArchive={() => router.push('/')}
      initialAspect="4:5"
    />
  );
}
