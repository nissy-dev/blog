import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { databaseId } from "../cloudflare.config.ts";

const [target, file] = process.argv.slice(2);
if ((target !== "local" && target !== "production") || !file) {
  throw new Error("Usage: d1.ts <local|production> <sql-file>");
}

const sql = readFileSync(file, "utf8");
const command =
  target === "local"
    ? ["d1", "raw", databaseId, "--local", "--sql", sql]
    : ["d1", "query", databaseId, "--sql", sql];

execFileSync("cf", command, { stdio: "inherit" });
