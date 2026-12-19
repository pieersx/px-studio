"use client";

import { useCallback, useSyncExternalStore } from "react";

// Conexión en vivo entre la vista del Usuario final y la Vista del dueño de una Demo.
// No hay base de datos: los datos viven en localStorage del navegador y se avisan entre
// pestañas con el evento "storage" (otras pestañas) y un evento propio (la misma pestaña).

const LOCAL_EVENT = "px-live";
const EMPTY: never[] = [];
const cache = new Map<string, { raw: string | null; value: unknown[] }>();

function read<T>(key: string): T[] {
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T[];
  let value: unknown[] = [];
  try {
    value = raw ? JSON.parse(raw) : [];
  } catch {
    value = [];
  }
  cache.set(key, { raw, value });
  return value as T[];
}

function write<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key }));
}

export function useLive<T extends { id: string }>(key: string) {
  const items = useSyncExternalStore(
    (notify) => {
      const onStorage = (e: StorageEvent) => e.key === key && notify();
      const onLocal = (e: Event) => (e as CustomEvent).detail === key && notify();
      window.addEventListener("storage", onStorage);
      window.addEventListener(LOCAL_EVENT, onLocal);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(LOCAL_EVENT, onLocal);
      };
    },
    () => read<T>(key),
    () => EMPTY as T[],
  );

  const add = useCallback((item: T) => write(key, [...read<T>(key), item]), [key]);
  const update = useCallback(
    (id: string, patch: Partial<T>) =>
      write(
        key,
        read<T>(key).map((x) => (x.id === id ? { ...x, ...patch } : x)),
      ),
    [key],
  );
  const clear = useCallback(() => write<T>(key, []), [key]);

  return { items, add, update, clear };
}

const subscribeNoop = () => () => {};
/** true solo en el navegador, después de hidratar (sin setState en efectos). */
export const useMounted = () =>
  useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

export const shortId = () => Math.random().toString(36).slice(2, 7).toUpperCase();
