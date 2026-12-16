
import { useCallback, useEffect, useState } from "react";
import { fetchLeaderboard } from "../services/leaderboard";

import "./LeaderBoard.css";

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLeaderboard = useCallback(async () => {
    try {
      const data = await fetchLeaderboard();

      const sortedEntries = [...data].sort(
        (a, b) => a.completionTime - b.completionTime
      );

      setEntries(sortedEntries);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load leaderboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();

    const interval = window.setInterval(
      loadLeaderboard,
      30000
    );

    return () => window.clearInterval(interval);
  }, [loadLeaderboard]);

  return (
    <section className="leaderboard-section" id="leaderboard">
      <div className="leaderboard-header">
        <span className="leaderboard-eyebrow">
          SDET LOGIC CHALLENGE
        </span>

        <h2>SDET Logic Leaderboard</h2>

        <p>
          The fastest solvers take the top spots.
        </p>
      </div>

      <div className="leaderboard-panel">
        {loading ? (
          <p className="leaderboard-message">
            Loading leaderboard...
          </p>
        ) : error ? (
          <p className="leaderboard-message leaderboard-error">
            {error}
          </p>
        ) : entries.length === 0 ? (
          <p className="leaderboard-message">
            No completed challenges yet. Be the first to make
            it to the leaderboard!
          </p>
        ) : (
          <div className="leaderboard-table-wrapper">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Participant</th>
                  <th>Completion Time</th>
                </tr>
              </thead>

              <tbody>
                {entries.map((entry, index) => (
                  <tr key={`${entry.completedAt}-${index}`}>
                    <td className="leaderboard-rank">
                      {index + 1}
                    </td>

                    <td className="leaderboard-name">
                      {entry.name}
                    </td>

                    <td className="leaderboard-time">
                      {formatTime(entry.completionTime)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
