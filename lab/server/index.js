import express from "express";
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const file =
  process.env.STATS_FILE ||
  fileURLToPath(new URL("./stats.json", import.meta.url));
const runs = new Map(
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [],
);
const app = express();
app.use(express.json({ limit: "2kb" }));
function stats(req, res) {
  const limit = Number(
    req.method === "POST" ? (req.body.limit ?? 12) : (req.query.limit ?? 12),
  );
  const matching = [...runs.values()].filter((x) => (x.limit ?? 12) === limit);
  const total = matching.length;
  let count = 0,
    sum = 0;
  const endings = {};
  for (const { crisis, round, ending } of matching) {
    count += Number(crisis);
    sum += round;
    const key =
      typeof ending === "string" && ending.trim()
        ? ending.trim()
        : crisis
          ? "生产过剩经济危机"
          : "其他完赛";
    endings[key] = (endings[key] || 0) + 1;
  }
  res.set("Cache-Control", "no-store").json({
    total,
    percent: total ? (100 * count) / total : 0,
    average: total ? sum / total : 0,
    endings,
  });
}
app.get("/api/stats", stats);
app.post("/api/stats", (req, res) => {
  const { id, round, crisis, limit = 12, ending } = req.body || {};
  if (
    ![12, 24].includes(limit) ||
    typeof id !== "string" ||
    !/^[-a-z0-9]{8,80}$/i.test(id) ||
    typeof crisis !== "boolean" ||
    !Number.isInteger(round) ||
    round < (crisis ? 3 : limit) ||
    round > limit ||
    (ending !== undefined && (typeof ending !== "string" || ending.length > 32))
  )
    return res.sendStatus(400);
  if (!runs.has(id)) {
    const entry = [
      id,
      ending ? { round, crisis, limit, ending } : { round, crisis, limit },
    ];
    writeFileSync(file + ".tmp", JSON.stringify([...runs, entry]));
    renameSync(file + ".tmp", file);
    runs.set(...entry);
  }
  stats(req, res);
});
app.listen(Number(process.env.PORT || 35187), "127.0.0.1", (error) => {
  if (error) throw error;
  console.log("Stats ready");
});
