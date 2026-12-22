/* Lumen Engine — Session Summary List component */
import { api, type SessionSummary } from "../api/client";
import { useEffect, useState } from "react";

interface SessionSummaryListProps {
  sessionId?: string;
  loading?: boolean;
  onDelete?: (sessionId: string) => void;
}

export default function SessionSummaryList({
  sessionId,
  loading,
  onDelete,
}: SessionSummaryListProps) {
  const [summaries, setSummaries] = useState<SessionSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;

    async function fetchSummaries() {
      setError(null);
      try {
        let data: SessionSummary[];
        if (sessionId) {
          data = await api.getSessionSummary(sessionId);
        } else {
          data = await api.listSessionSummaries();
        }
        setSummaries(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load session summaries"
        );
      }
    }

    fetchSummaries();
  }, [sessionId, loading]);

  if (loading) {
    return <div className="loading">Loading session summaries...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="empty-state">
        <p>
          No session summaries yet. Execute a skill to create one.
        </p>
      </div>
    );
  }

  return (
    <div className="session-summary-list">
      <p className="results-count">
        {summaries.length} session summary{"s": summaries.length !== 1}
        {sessionId ? ` for session ${sessionId}` : ""}
      </p>

      <table>
        <thead>
          <tr>
            <th>Summary</th>
            <th>Skill</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => (
            <tr key={summary.id}>
              <td>
                {summary.summary_text.substring(0, 80)}{"...": summary.summary_text.length > 80}
              </td>
              <td>{summary.skill_id || "-"}</td>
              <td>{summary.created_at}</td>
              <td>
                {onDelete && (
                  <button
                    onClick={() => onDelete(summary.session_id)}
                    className="danger-btn"
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
