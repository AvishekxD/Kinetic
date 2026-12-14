'use client';

import Image from 'next/image';
import { motion, type Variants } from 'framer-motion';

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: 'easeOut' },
  },
};

export default function UnderConstructionNotice({ imageSrc }: { imageSrc: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 text-center text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-44 w-44 sm:h-56 sm:w-56">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full w-full"
          >
            <Image
              src={imageSrc}
              alt="Cartoon HackerBoy character"
              width={500}
              height={500}
              priority
              className="h-full w-full object-contain"
            />
          </motion.div>
        </div>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.18 } } }}
          className="mx-auto max-w-5xl font-sans text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-tight tracking-[-0.025em]"
        >
          <motion.span
            variants={lineVariants}
            className="block bg-gradient-to-b from-white via-neutral-200 to-neutral-500 bg-clip-text text-transparent"
          >
            This Area is Under-Construction.
          </motion.span>
          <motion.span
            variants={lineVariants}
            className="block bg-gradient-to-b from-white via-neutral-200 to-neutral-500 bg-clip-text text-transparent"
          >
            Please check back later....
          </motion.span>
        </motion.h1>
      </div>
    </main>
  );
}
