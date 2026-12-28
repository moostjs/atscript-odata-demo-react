// The shell: the header, the routed screen, toasts and the footer.
import { Suspense, use } from "react";
import { Outlet } from "react-router";

import { AppHeader } from "./components/app-header";
import { Toasts } from "./components/toasts";
import { LeaveGuard } from "./lib/leave-guard";
import { connected } from "./odata";

export function App() {
  return (
    <>
      <AppHeader />
      <main>
        <Suspense fallback={<Loading />}>
          <Screen />
        </Suspense>
      </main>
      <footer className="ftr">
        <span>Sample data, shared with everyone and reset every 30 minutes.</span>
        <a href="https://odata.atscript.dev" target="_blank" rel="noopener">
          Powered by <b>Atscript OData</b>
        </a>
      </footer>
      <Toasts />
      <LeaveGuard />
    </>
  );
}

function Loading() {
  return (
    <p className="loading">
      <title>Roastery</title>
      Loading…
    </p>
  );
}

/** The shell shows at once; the first screen waits for the live $metadata (src/odata.ts). This page is only for a start
 *  without the service. When it goes away later, the tables keep what they show, say "Offline, data from …", and load
 *  again when it is back. https://ui.atscript.dev/tables/offline */
function Screen() {
  if (use(connected)) return <Outlet />;
  return (
    <section className="card layer-0 message" role="alert">
      <title>Roastery</title>
      <h1>The service is not answering. Try again in a minute.</h1>
      <button type="button" className="scope-primary c8-filled btn" onClick={() => location.reload()}>
        Try again
      </button>
    </section>
  );
}
