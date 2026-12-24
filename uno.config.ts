// The whole look is this app's: one palette here, and vunor derives every surface from it, the app's own (the
// shortcuts below, by the class names the components use) and Atscript UI's dialogs, menus and tables. The fonts and the
// brand's images are in src/styles/app.css and public/brand/. https://ui.atscript.dev/styling/
import { allShortcuts, asPresetVunor, defineShortcuts, mergeVunorShortcuts } from "@atscript/ui-styles";
import { defineConfig } from "unocss";
import { vunorShortcuts, whenCanHover } from "vunor/theme";

// Popups and dialogs come and go: a keyframe animation each way (keyframes in the preflight below), since Radix keeps
// a closing one mounted until its exit animation ends. Menus grow from their trigger; dialogs rise; overlays fade.
const motion = (name: string) => ({
  "motion-safe:data-[state=open]:": `[animation:app-${name}-in_150ms_ease-out]`,
  "motion-safe:data-[state=closed]:": `[animation:app-${name}-out_100ms_ease-in_forwards]`,
});
const dialogs = ["action-form", "config-dialog", "confirm-dialog", "filter-dialog", "value-help-dialog"];

const app = defineShortcuts({
  // The shell: panels are `layer-0` on the `layer-1` page. The header carries `dark`: vunor's dark layers apply inside it
  // in both themes, an espresso band. The screen's link in it is vunor's own `c8-flat-selected`
  hdr: "layer-0",
  "page-hd": "[&_:is(p,.count)]:text-current/60",
  sheet: { "": "layer-0", "lt-lg:": "shadow-popup" }, // below 1024 px the sheet lies over the screen
  "record-ft": "bg-current",
  notice: "scope-warn surface-100",
  loading: "text-current/60",
  ftr: { "": "text-current/60", [whenCanHover]: { "[&_a:hover]:": "scope-primary text-current-hl" } },
  toast: { "": "layer-0 shadow-popup", "[&.good]:": "current-hl-good-500", "[&.bad]:": "current-hl-error-500" },

  // Lists, records and the order page
  search: { "": "scope-primary layer-0 h-fingertip current-outline-hl", "focus-within:": "current-border-hl outline i8-apply-outline", "[&>span]:": "text-current/60" },
  "more-filters": "scope-primary text-current-hl",
  selcount: "scope-primary bg-current-hl/15 text-current-hl", // as Atscript UI's filter chips
  named: { [whenCanHover]: { "hover:": "scope-primary text-current-hl underline" } }, // the link to a record
  roast: { "[&_b]:": "scope-secondary bg-scope-color-500/25", "[&_b.on]:": "bg-scope-color-500" },
  pill: {
    "": "scope-grey surface-100", // Delivered
    "[&[data-status=N]]:": "scope-primary surface-700", // New, to confirm: the one solid pill
    "[&[data-status=C]]:": "scope-warn",
    "[&[data-status=S]]:": "scope-good",
    "[&[data-status=X]]:": "scope-error",
  },
  crumbs: { "": "text-current/60", "[&_a]:": "scope-primary text-current-hl" },
  "order-who": "text-current/80",
  figures: "[&_dt]:text-current/60",

  // The custom form fields (components/fields/): the roast scale in the roast dots' colours
  "roast-scale": { "[&_[role=radio]]:": "scope-secondary bg-scope-color-500/25", "[&_[role=radio].on]:": "bg-scope-color-500" },
  "line-total": "text-current/60",
  "about-dialog": { "[&_.powered]:": "scope-primary text-current-hl", "[&_.note]:": "text-current/60" },

  // Atscript UI's own hooks, overridden as the docs say: one variant key each, `!` to win over the baked utility,
  // `""` to drop the baked classes of that key
  "as-cell-number": "!font-inherit",
  // A changed field: no left rail (`""` drops it); in the form of a saved record (`.edit`) its label in the primary
  // highlight and a Changed pill after it, styled as the status pills (the root already has `scope-primary` then; the
  // label's own ::after is the required " *").
  // https://ui.atscript.dev/forms/change-tracking#the-default-marker-and-how-to-restyle-it
  "as-default-field": {
    // The cup score's grade (components/fields/cup-score.tsx), a pill like the order statuses
    "[&[data-grade]_.as-suffix]:": "scope-grey surface-100",
    "[&[data-grade=good]_.as-suffix]:": "scope-secondary",
    "[&[data-grade=excellent]_.as-suffix]:": "scope-primary",
    "[&[data-grade=outstanding]_.as-suffix]:": "scope-good",
    "[&:is([data-dirty])]:before:": "",
    "[.edit_&:is([data-dirty])_.as-field-label]:": "text-current-hl",
    "[.edit_&:is([data-dirty])_.as-field-header-content]:after:":
      "content-['Changed'] surface-100 inline-flex items-center h-[18px] px-[7px] rounded-full text-[11px] font-600 leading-none tracking-[0.01em]",
  },
  "as-table": { "[&_:is(th,td):not(.as-td-select)]:": "!px-[8px]" },
  "as-filter-field": "!min-w-0 !max-w-[20em]",
  "as-filter-field-search": { "": "!w-[4em] !min-w-[4em] transition-[width] duration-150", "[.as-filter-field:focus-within_&]:": "!w-[7.5em]", "[&[placeholder]]:": "!w-[7.5em]" },

  // Popups (Atscript UI's menus, popovers and dropdowns, and the toolbar's) grow from their trigger
  "popup-card": { "": "origin-[var(--radix-popper-transform-origin)]", ...motion("pop") },
  // Dialogs rise over a dimmed page: espresso in light; in dark, black over the espresso page (the dialogs are its
  // darkest layer already). Atscript UI's overlay is black at 30 %: `!` beats it
  ...Object.fromEntries(dialogs.flatMap((name) => [[`as-${name}-content`, motion("rise")], [`as-${name}-overlay`, { "": "!bg-neutral-dark-0/58 dark:!bg-black/68", ...motion("fade") }]])),
});

export default defineConfig({
  content: { filesystem: ["src/**/*.tsx"] },
  presets: [
    ...asPresetVunor({
      baseRadius: "8px",
      palette: {
        // Roastery's coffee: primary a roast caramel; neutral an espresso and grey a roasted taupe, the page's warm paper
        // and Atscript UI's dialogs and tables; secondary the kraft of a coffee bag; warn the amber of crema, kept as
        // bright as a yellow is (less flatness); error a coffee cherry; good a coffee leaf
        colors: { primary: "#a5592a", neutral: "#3a2418", grey: "#76645a", secondary: "#c49b68", warn: { color: "#e3a33a", flatness: 0.5 }, error: "#c0283a", good: "#3c7d46" },
        darkest: 0.16, // a deep espresso dark theme
        layersDepth: 0.1, // the page a shade deeper than its panels: paper under cards
        layerPalette: { desaturate: 0.5, saturate: { dark: 0.3 } }, // paper, not cream; the darkest layers keep their brown
      },
    }),
  ],
  shortcuts: [vunorShortcuts(mergeVunorShortcuts([allShortcuts, app]))],
  preflights: [
    {
      getCSS: () => `
        @keyframes app-pop-in { from { opacity: 0; scale: 0.96; } }
        @keyframes app-pop-out { to { opacity: 0; scale: 0.96; } }
        @keyframes app-rise-in { from { opacity: 0; translate: 0 8px; } }
        @keyframes app-rise-out { to { opacity: 0; translate: 0 8px; } }
        @keyframes app-fade-in { from { opacity: 0; } }
        @keyframes app-fade-out { to { opacity: 0; } }`,
    },
  ],
});
