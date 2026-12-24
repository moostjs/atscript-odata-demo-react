import { useEffect, useEffectEvent, useState } from "react";

import { errorText, toast } from "./toasts";

/** Whether a part of the address can be a record's ID. */
export const isRecordId = (text = "") => /^\d+$/.test(text);

/** Reads one record when the component mounts, when `version` changes, and on `reload()`. Another record needs another
 *  `key` on the component. Reads made together with those of a table go out with them, as one $batch:
 *  https://odata.atscript.dev/guide/browser-client#batching */
export function useRecord<R>(read: (signal?: AbortSignal) => Promise<R | null>, version = 0) {
  const [{ record, error }, setState] = useState<{ record?: R; error?: string }>({});

  async function reload(signal?: AbortSignal): Promise<void> {
    try {
      const found = await read(signal);
      setState(found ? { record: found } : { error: "There is no such record." });
    } catch (reason) {
      if (signal?.aborted) return;
      if (record) toast("bad", "Could not read the record again", errorText(reason));
      else setState({ error: errorText(reason) });
    }
  }
  const onVersion = useEffectEvent(reload);
  useEffect(() => {
    const reading = new AbortController();
    onVersion(reading.signal);
    return () => reading.abort();
  }, [version]);
  return { record, error, reload };
}
