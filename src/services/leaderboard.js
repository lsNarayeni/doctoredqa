
const API_URL = "/api/leaderboard";

/**
 * Fetch all leaderboard entries.
 */
export async function fetchLeaderboard() {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to fetch leaderboard.");
  }

  return data.entries || [];
}

/**
 * Submit a completed crossword attempt.
 */
export async function submitLeaderboardEntry(name, completionTime) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      completionTime,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to submit your result.");
  }

  return data;
}
