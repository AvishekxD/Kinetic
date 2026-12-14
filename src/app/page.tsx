import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import UnderConstructionNotice from '@/components/UnderConstructionNotice';

const characterImages = [
  '/under-construction/HackerBoy3.png',
  '/under-construction/HackerBoy9.png',
  '/under-construction/HackerBoy10.png',
  '/under-construction/HackerBoy4.png',
  '/under-construction/HackerBoy5.png',
  '/under-construction/HackerBoy6.png',
];

export const metadata: Metadata = {
  title: 'Under Construction — Kinetic UI Archive',
  description: 'Kinetic UI Archive is temporarily under construction.',
};

export default function HomePage() {
  return (
    <Suspense fallback={<UnderConstructionNotice imageSrc={characterImages[0]} />}>
      <RandomizedNotice />
    </Suspense>
  );
}

async function getRandomCharacterImage() {
  await connection();

  const randomIndex = Math.floor(Math.random() * characterImages.length);
  return characterImages[randomIndex];
}

async function RandomizedNotice() {
  const imageSrc = await getRandomCharacterImage();
  return <UnderConstructionNotice imageSrc={imageSrc} />;
}
