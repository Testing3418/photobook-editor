import { useEffect, useMemo, useState } from 'react';

export type Orientation = 'portrait' | 'landscape';

function getOrientation(): Orientation {
  if (typeof window === 'undefined') return 'landscape';
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

export function useOrientation() {
  const [orientation, setOrientation] = useState<Orientation>(() => getOrientation());

  useEffect(() => {
    const onResize = () => setOrientation(getOrientation());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return useMemo(
    () => ({
      orientation,
      isPortrait: orientation === 'portrait',
      isLandscape: orientation === 'landscape'
    }),
    [orientation]
  );
}
