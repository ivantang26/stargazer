"use client";

import { motion } from "motion/react";
import { SPRING_SOFT } from "@/lib/motion-tokens";

/**
 * Damped spring micro-interaction (technique 4) for committed, interactive
 * cards: a small spring lift on hover, pressed down on tap. Under the
 * shared policy (MotionConfig reducedMotion="always") the lift is stripped
 * and the card rests — content and focus states are untouched. The card is
 * still a plain element: server-rendered markup is identical at rest.
 */
export default function SpringCard({
  children,
  className = "",
  ...rest
}: React.ComponentProps<typeof motion.article>) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ y: -1 }}
      transition={SPRING_SOFT}
      className={className}
      {...rest}
    >
      {children}
    </motion.article>
  );
}
