import { useState } from "react";

/**
 * ApprovalCard — wraps assistant messages with approve/reject/revise actions.
 *
 * Props:
 *   - messageIndex: index of the message in the conversation
 *   - conversationId: the conversation this message belongs to
 *   - approvalStatus: current status ("approved" | "rejected" | "revision_requested" | null)
 *   - onApprove: (messageIndex, action, feedback?) => Promise
 *   - onRequestRevision: (feedback) => void — sends feedback as a new chat message
 */
export default function ApprovalCard({
  messageIndex,
  conversationId,
  approvalStatus,
  onApprove,
  onRequestRevision,
}) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAction = async (action, feedbackText = null) => {
    setLoading(true);
    try {
      await onApprove(messageIndex, action, feedbackText);
      setShowFeedback(false);
      setFeedback("");
    } finally {
      setLoading(false);
    }
  };

  const handleRevisionSubmit = async () => {
    const trimmed = feedback.trim();
    if (!trimmed) return;

    // Save the approval status
    await handleAction("revision_requested", trimmed);

    // Send the feedback as a new chat message for the AI to act on
    if (onRequestRevision) {
      onRequestRevision(trimmed);
    }
  };

  // Already actioned — show status badge
  if (approvalStatus) {
    const badges = {
      approved: {
        label: "Approved",
        classes: "bg-green-100 text-green-700 border-green-200",
      },
      rejected: {
        label: "Rejected",
        classes: "bg-red-100 text-red-700 border-red-200",
      },
      revision_requested: {
        label: "Changes Requested",
        classes: "bg-amber-100 text-amber-700 border-amber-200",
      },
    };

    const badge = badges[approvalStatus] || badges.approved;

    return (
      <div className="mt-2 pt-2 border-t border-gray-100">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-medium border ${badge.classes}`}
        >
          {badge.label}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      {!showFeedback ? (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 mr-1">Review:</span>
          <button
            onClick={() => handleAction("approved")}
            disabled={loading}
            className="rounded-full px-3 py-1 text-xs font-medium bg-green-100 text-green-700
                       border border-green-200 hover:bg-green-200 transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Approve
          </button>
          <button
            onClick={() => setShowFeedback(true)}
            disabled={loading}
            className="rounded-full px-3 py-1 text-xs font-medium bg-amber-100 text-amber-700
                       border border-amber-200 hover:bg-amber-200 transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Request Changes
          </button>
          <button
            onClick={() => handleAction("rejected")}
            disabled={loading}
            className="rounded-full px-3 py-1 text-xs font-medium bg-red-100 text-red-700
                       border border-red-200 hover:bg-red-200 transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reject
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Describe what changes you'd like..."
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs
                       focus:border-amber-400 focus:ring-2 focus:ring-amber-100 focus:outline-none
                       resize-none"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={handleRevisionSubmit}
              disabled={!feedback.trim() || loading}
              className="rounded-full px-3 py-1 text-xs font-medium bg-amber-500 text-white
                         hover:bg-amber-600 transition-colors
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send Revision Request
            </button>
            <button
              onClick={() => {
                setShowFeedback(false);
                setFeedback("");
              }}
              className="rounded-full px-3 py-1 text-xs font-medium text-gray-500
                         hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
