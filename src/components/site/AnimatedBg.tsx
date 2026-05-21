import { motion } from "framer-motion";

/**
 * Living animated background — floating gradient orbs + grid + noise.
 * Pure CSS/SVG/framer-motion (no canvas/webgl) → fast & SSR-safe.
 */
export function AnimatedBg() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {/* Grid layer */}
      <div className="absolute inset-0 bg-grid opacity-30" />

      {/* Radial mask vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, oklch(0.22 0.08 142 / 0.55), transparent 55%), radial-gradient(ellipse at 100% 100%, oklch(0.22 0.08 92 / 0.35), transparent 60%)",
        }}
      />

      {/* Floating neon orbs */}
      <motion.div
        className="absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full"
        style={{ background: "var(--gradient-neon)", filter: "blur(120px)", opacity: 0.35 }}
        animate={{ x: [0, 80, -40, 0], y: [0, 60, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-160px] top-1/2 h-[460px] w-[460px] rounded-full"
        style={{ background: "var(--gradient-gold)", filter: "blur(140px)", opacity: 0.28 }}
        animate={{ x: [0, -60, 30, 0], y: [0, -40, 50, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-1/3 bottom-[-200px] h-[400px] w-[400px] rounded-full"
        style={{ background: "var(--gradient-neon)", filter: "blur(140px)", opacity: 0.2 }}
        animate={{ x: [0, 40, -50, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Scanlines overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 3px)",
        }}
      />
    </div>
  );
}
