// A question to answer before going on, in the looks of Atscript UI's own confirmations.
import { useAsFocusReturn } from "@atscript/react-form";
import { AlertDialog } from "radix-ui";

interface ConfirmDialogProps {
  open: boolean;
  question: string;
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  question,
  confirmText,
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const returnFocus = useAsFocusReturn(open);
  return (
    <AlertDialog.Root open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="as-confirm-dialog-overlay" />
        <AlertDialog.Content
          className="as-confirm-dialog-content"
          onEscapeKeyDown={onCancel}
          onCloseAutoFocus={returnFocus}
        >
          <div className="as-confirm-dialog-body-wrap">
            <AlertDialog.Title className="as-confirm-dialog-title">Confirmation</AlertDialog.Title>
            <AlertDialog.Description className="as-confirm-dialog-body">{question}</AlertDialog.Description>
          </div>
          <div className="as-confirm-dialog-footer">
            <AlertDialog.Cancel className="as-confirm-dialog-cancel" onClick={onCancel}>
              {cancelText}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              className="as-confirm-dialog-confirm as-confirm-dialog-confirm-error"
              onClick={onConfirm}
            >
              {confirmText}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
