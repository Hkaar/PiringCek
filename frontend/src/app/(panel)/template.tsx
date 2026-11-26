"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/motion";

/** Re-mounts on every panel navigation, so each page eases in. */
export default function PanelTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
