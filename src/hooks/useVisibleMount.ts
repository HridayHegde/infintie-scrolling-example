import { useCallback, useEffect, useState } from 'react';

export interface UseVisibleMountOptions {
  rootMargin?: string;
  threshold?: number;
}

export interface UseVisibleMountResult<T extends HTMLElement> {
  ref: (node: T | null) => void;
  shouldRender: boolean;
}

export function useVisibleMount<T extends HTMLElement = HTMLDivElement>(
  options: UseVisibleMountOptions = {}
): UseVisibleMountResult<T> {
  const { rootMargin = '300px 0px', threshold = 0 } = options;
  const [node, setNode] = useState<T | null>(null);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  const ref = useCallback((nextNode: T | null) => {
    setNode(nextNode);
  }, []);

  useEffect(() => {
    if (!node || hasBeenVisible) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setHasBeenVisible(true);
          observer.disconnect();
        }
      },
      {
        root: null,
        rootMargin,
        threshold,
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasBeenVisible, node, rootMargin, threshold]);

  return {
    ref,
    shouldRender: hasBeenVisible,
  };
}
