import { useState } from "react";

import { Dialog } from "./dialog";

export function AboutDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="c8-flat btn" onClick={() => setOpen(true)}>
        About
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="About Roastery"
        description="What this app is"
        className="about-dialog"
      >
        <div className="as-action-form-body">
          <img src="/brand/latte.webp" alt="" width="136" height="136" />
          <a className="powered" href="https://odata.atscript.dev" target="_blank" rel="noopener">
            Powered by Atscript OData
          </a>
          <p>A sample back office for a coffee roaster: its coffees, the orders of the cafés that buy them, and the sales.</p>
          <p className="note">Sample data, shared with everyone and reset every 30 minutes.</p>
        </div>
        <footer className="as-action-form-footer">
          <a
            className="scope-primary c8-filled btn"
            href="https://github.com/moostjs/atscript-odata-demo-react"
            target="_blank"
            rel="noopener"
          >
            Source code
          </a>
        </footer>
      </Dialog>
    </>
  );
}
