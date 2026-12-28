# Roastery in React: an Atscript UI app over an OData v4 service

Roastery is a coffee roaster's wholesale desk: its coffees, the orders of the cafés that buy them, and its sales as key
figures, charts and totals that the service adds up. Its screens are [Atscript UI](https://ui.atscript.dev)'s React
tables, charts and forms, and the page talks to an OData v4 service with the browser client of
[Atscript OData](https://odata.atscript.dev), with no server of your own in between.

![The Coffees list with a coffee open beside it](.github/screenshot.png)

The same app in Vue, with a few screens more: [atscript-odata-demo-browser](https://github.com/moostjs/atscript-odata-demo-browser).

## Run it

You need Node 22.12 or newer and pnpm 10 (`corepack enable` picks the version the repo pins).

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints. The app uses the public service at `https://demo.odata.atscript.dev/odata/v4/roastery`
through Vite's proxy. Everyone shares its data, and it resets every 30 minutes.
Its orders are draft-enabled, as in SAP® CAP, and the app saves them like any other record.

`pnpm check` type-checks the app, and `pnpm build` builds it into `dist/`.

## What's where

| Path | Written by | What |
| --- | --- | --- |
| `atscript.config.ts` | you | Atscript's plugins; the OData plugin turns `src/generated/roastery.xml` into types on every build |
| `src/generated/` | the tools | `roastery.xml` (the service's `$metadata`), `roastery.value-helps.json` (the language it was read in), `roastery.as` (the types), `roastery.model.gen.ts` (the service model and the operation handles). Never edit these files: `pnpm generate` and the build write them |
| `src/model/roastery.ui.as` | you | `annotate` blocks over the generated types: column widths, the form grid, hidden fields, custom form fields, and what the Sales page groups by and adds up |
| `src/model/coffee-row.as` | you | the Sold column the page adds to Coffees, on a view of Coffees |
| `src/odata.ts` | you | the OData client factory, Atscript UI's source of data, and how Sold is computed |
| `src/main.tsx`, `src/routes.tsx`, `src/app.tsx` | you | the entry, the routes, and the shell, whose first screen waits for the live `$metadata` |
| `src/screens/` | you | Coffees, Orders, one order, a new order, and Sales with its [key figures](https://ui.atscript.dev/tables/kpis), [charts](https://ui.atscript.dev/tables/charts), [totals](https://ui.atscript.dev/tables/totals) whose groups open to their orders, an [Excel export](https://ui.atscript.dev/tables/export) and [saved views](https://ui.atscript.dev/tables/presets) |
| `src/components/` | you | what the screens are made of: the list page and its toolbar, the forms of a record, the side sheet, the dialogs; our own form fields in `fields/` |
| `src/lib/` | you | what the screens share: reading a record, sending a form, a list's state in the address, the guard of unsaved edits, toasts, the theme; the saved views of Sales, which stay in the visitor's browser (`saved-views.ts`) |
| `vite.config.ts` | you | the Vite plugins and the proxy to `ODATA_URL` |
| `uno.config.ts`, `src/styles/app.css`, `public/` | you | the look: one palette on [vunor](https://vunor.atscript.dev), the fonts and the brand's images, and the layout |

Read the code in this order:

1. `atscript.config.ts` and `src/generated/roastery.as`
2. `src/model/`
3. `src/odata.ts`
4. `src/screens/orders-screen.tsx` on `src/components/list-page.tsx`, a list, then `coffees-screen.tsx`, a list with a
   form beside it
5. `src/components/record-form.tsx`, how a record is created and saved
6. `src/screens/order-screen.tsx`

The guides behind it: [the browser client](https://odata.atscript.dev/guide/browser-client),
[tables](https://ui.atscript.dev/tables/) and [forms](https://ui.atscript.dev/forms/).

## Your own service

1. Put its URL in the `generate` script of `package.json` and run `pnpm generate`. It saves the service's `$metadata`
   into `src/generated/`, and Atscript generates the types from it. Run it again when the service changes, and commit
   the result.
2. Set `ODATA_URL` to it, in the shell or in `.env.local`. Vite's proxy sends the page's `/odata/v4/roastery` there,
   whatever its path.
3. Write your own `annotate` blocks and screens for its types: these screens are for the Roastery's.

## License

MIT
