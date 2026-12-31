import { useLayoutEffect, useState, useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => matchMedia(query).matches,
  );
}

/** Where the browser forbids storage, reading `localStorage` throws: the theme then holds until the page closes. */
function storage(): Storage | undefined {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
}

/** Vunor's dark mode is the class `dark` on <html>. It follows the system until the user chooses. */
export function useDark(): [dark: boolean, toggle: () => void] {
  const system = useMediaQuery("(prefers-color-scheme: dark)");
  const [chosen, setChosen] = useState(() => storage()?.getItem("theme"));
  const dark = chosen ? chosen === "dark" : system;
  useLayoutEffect(() => void document.documentElement.classList.toggle("dark", dark), [dark]);

  function toggle() {
    const next = dark ? "light" : "dark";
    storage()?.setItem("theme", next);
    setChosen(next);
  }
  return [dark, toggle];
}
