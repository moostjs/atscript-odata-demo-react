import { Toast } from "radix-ui";

import { dismissToast, useToasts } from "../lib/toasts";

export function Toasts() {
  const toasts = useToasts();
  return (
    <Toast.Provider duration={5000}>
      {toasts.map(({ id, tone, title, message }) => (
        // a failure stays until it is dismissed
        <Toast.Root
          key={id}
          className={`toast ${tone}`}
          duration={tone === "bad" ? Infinity : undefined}
          onOpenChange={() => dismissToast(id)}
        >
          <Toast.Title className="toast-title">{title}</Toast.Title>
          {message && <Toast.Description className="toast-message">{message}</Toast.Description>}
          <Toast.Close className="toast-close" aria-label="Dismiss">
            <span className="i-as-close" aria-hidden="true" />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className="toasts" />
    </Toast.Provider>
  );
}
