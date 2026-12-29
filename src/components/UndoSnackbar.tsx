export interface UndoSnackbarProps {
  message: string;
  onUndo: () => void;
  error?: string;
}

export function UndoSnackbar({ message, onUndo, error }: UndoSnackbarProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-xl bg-error px-5 py-3 text-error-content shadow-lg"
      >
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-xl bg-neutral px-5 py-3 text-neutral-content shadow-lg"
    >
      <span>{message}</span>
      <button
        type="button"
        className="btn btn-sm btn-ghost font-bold"
        onClick={onUndo}
      >
        Undo
      </button>
    </div>
  );
}
