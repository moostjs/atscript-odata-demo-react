// The wordmark, the screens, the theme and About. `dark` on the header: vunor's dark layers inside it in both themes.
import { NavLink, Link } from "react-router";

import { useDark } from "../lib/media";
import { AboutDialog } from "./about-dialog";

const screens = [
  { path: "/coffees", title: "Coffees" },
  { path: "/orders", title: "Orders" },
  { path: "/sales", title: "Sales" },
];

export function AppHeader() {
  const [dark, toggleDark] = useDark();
  return (
    <header className="hdr dark">
      <Link to="/" className="brand">
        <img src="/brand/roastery.svg" alt="Roastery" width="131" height="23" />
      </Link>
      <nav className="main" aria-label="Screens">
        {screens.map(({ path, title }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => (isActive ? "c8-flat scope-primary c8-flat-selected" : "c8-flat")}
          >
            {title}
          </NavLink>
        ))}
      </nav>
      <span className="spacer" />
      <button
        type="button"
        className="c8-flat btn btn-square"
        aria-label={dark ? "Light theme" : "Dark theme"}
        onClick={toggleDark}
      >
        <span className={dark ? "i-as-sun" : "i-as-moon"} />
      </button>
      <AboutDialog />
    </header>
  );
}
