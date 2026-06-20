import { useEffect, useRef } from "react";

export function useClickOutside(handler: () => void) {
  const ref = useRef<HTMLDivElement>(null);

  /* Ref para evitar stale closure sin depender de handler en el effect */
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        handlerRef.current();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return ref;
}
