import React from 'react';

/**
 * Restrained ambient depth layer.
 * Uses pure CSS radial washes (zero continuous canvas GPU loops, zero distraction behind text)
 * so both dark and light themes stay crisp, calm, and legible.
 */
export default function ParticleBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Subtle light-mode architectural wash */}
      <div className="block dark:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(20,108,59,0.06),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(14,116,144,0.05),transparent_50%)]" />
      {/* Subtle dark-mode obsidian ambient depth */}
      <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.09),transparent_45%),radial-gradient(ellipse_at_top_right,rgba(14,165,233,0.07),transparent_45%)]" />
    </div>
  );
}
