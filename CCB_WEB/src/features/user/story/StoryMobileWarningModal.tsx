import { useStoryContent } from "./useStoryContent";

export function StoryMobileWarningModal({
  onContinue,
  onClose,
}: {
  onContinue: () => void;
  onClose: () => void;
}) {
  const { meta, ui } = useStoryContent();

  return (
    <div className="stp-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="stp-modal-title">
      <div className="stp-modal-card">
        <span className="stp-modal-icon" aria-hidden="true">🖥️</span>
        <h2 id="stp-modal-title" className="stp-modal-title">
          {ui.modalTitle}
        </h2>
        <p className="stp-modal-body">{meta.mobileWarning}</p>
        <div className="stp-modal-actions">
          <button
            type="button"
            id="stp-modal-confirm"
            className="stp-modal-btn stp-modal-btn--primary"
            onClick={onContinue}
          >
            {ui.modalConfirm}
          </button>
          <button
            type="button"
            id="stp-modal-cancel"
            className="stp-modal-btn stp-modal-btn--ghost"
            onClick={onClose}
          >
            {ui.modalCancel}
          </button>
        </div>
      </div>
    </div>
  );
}
