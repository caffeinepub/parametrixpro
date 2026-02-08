import { type ReactNode } from 'react';

interface TabContentTransitionProps {
  children: ReactNode;
  transitionKey: string;
}

/**
 * Lightweight wrapper that applies consistent enter animations to tab content.
 * Respects reduced-motion preferences by disabling animation when requested.
 */
export function TabContentTransition({ children, transitionKey }: TabContentTransitionProps) {
  return (
    <div
      key={transitionKey}
      className="animate-tab-enter motion-reduce:animate-none motion-reduce:opacity-100 h-full"
    >
      {children}
    </div>
  );
}
