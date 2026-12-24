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

/** Vunor's dark mode is the class `dark` on <html>. It follows the system until the user chooses. */
export function useDark(): [dark: boolean, toggle: () => void] {
  const system = useMediaQuery("(prefers-color-scheme: dark)");
  const [chosen, setChosen] = useState(() => localStorage.getItem("theme"));
  const dark = chosen ? chosen === "dark" : system;
  useLayoutEffect(() => void document.documentElement.classList.toggle("dark", dark), [dark]);

  function toggle() {
    const next = dark ? "light" : "dark";
    localStorage.setItem("theme", next);
    setChosen(next);
  }
  return [dark, toggle];
}
