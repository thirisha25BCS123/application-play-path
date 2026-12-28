import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Resolves whether animations should be reduced based on the user's in-app
 * preference combined with the OS AccessibilityInfo reduce-motion setting.
 */
export function useReducedMotion(
  preference: 'system' | 'on' | 'off' = 'system'
): boolean {
  const [systemReduced, setSystemReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReduced(Boolean(enabled));
      })
      .catch(() => {
        if (mounted) setSystemReduced(false);
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        if (mounted) setSystemReduced(Boolean(enabled));
      }
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  if (preference === 'on') return true;
  if (preference === 'off') return false;
  return systemReduced;
}
