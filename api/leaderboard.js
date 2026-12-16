
const GITHUB_API = "https://api.github.com";
const FILE_PATH = "data/leaderboard.json";

const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.GITHUB_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN;

const getHeaders = () => ({
  Accept: "application/vnd.github+json",
  Authorization: `Bearer ${TOKEN}`,
  "X-GitHub-Api-Version": "2022-11-28",
});

const getFileUrl = () =>
  `${GITHUB_API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`;

async function readLeaderboard() {
  const response = await fetch(getFileUrl(), {
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(`GitHub read failed: ${response.status}`);
  }

  const file = await response.json();
  const content = Buffer.from(file.content, "base64").toString("utf8");

  return {
    entries: JSON.parse(content),
    sha: file.sha,
  };
}

async function saveLeaderboard(entries, sha) {
  const content = Buffer.from(
    JSON.stringify(entries, null, 2)
  ).toString("base64");

  const response = await fetch(
    `${GITHUB_API}/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`,
    {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({
        message: "Update SDET Logic leaderboard",
        content,
        sha,
        branch: BRANCH,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      `GitHub write failed: ${error.message || response.status}`
    );
  }

  return response.json();
}

export default async function handler(req, res) {
  if (!TOKEN || !OWNER || !REPO) {
    return res.status(500).json({
      error: "GitHub configuration is missing.",
    });
  }

  try {
    if (req.method === "GET") {
      const { entries } = await readLeaderboard();

      entries.sort(
        (a, b) => a.completionTime - b.completionTime
      );

      return res.status(200).json({ entries });
    }

    if (req.method === "POST") {
      const { name, completionTime } = req.body || {};

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 40
      ) {
        return res.status(400).json({
          error: "Enter a valid name (maximum 40 characters).",
        });
      }

      if (
        !Number.isInteger(completionTime) ||
        completionTime < 1 ||
        completionTime > 86400
      ) {
        return res.status(400).json({
          error: "Invalid completion time.",
        });
      }

      const { entries, sha } = await readLeaderboard();

      const newEntry = {
        name: name.trim(),
        completionTime,
        completedAt: new Date().toISOString(),
      };

      entries.push(newEntry);

      entries.sort(
        (a, b) => a.completionTime - b.completionTime
      );

      await saveLeaderboard(entries, sha);

      return res.status(201).json({
        message: "Leaderboard updated successfully.",
        entry: newEntry,
        entries,
      });
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({
      error: "Method not allowed.",
    });
  } catch (error) {
    console.error("Leaderboard API error:", error);

    return res.status(500).json({
      error: "Unable to process leaderboard request.",
    });
  }
}
