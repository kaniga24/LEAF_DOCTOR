import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const SETTLE_EASE = [0.16, 1, 0.3, 1] as const;

export function FadeSection({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.35, delay, ease: SETTLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SubtleReveal({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduced ? 0 : 0.4, ease: SETTLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
