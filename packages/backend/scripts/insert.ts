import path from "node:path";
import { getPostById, getPostIds } from "@blog/libs/repositories";

const CONTENTS_DIR = path.resolve(process.cwd(), "../../contents");

const WORKER_ENV = process.env.WORKER_ENV ?? "development";
const ENDPOINT =
  process.env.FTS_API_ORIGIN ??
  (WORKER_ENV === "production"
    ? "https://blog.nissy-dev.workers.dev"
    : "http://localhost:8787");

async function main() {
  const authInfo = process.env.AUTH_INFO;
  if (WORKER_ENV === "production" && !authInfo) {
    throw new Error("AUTH_INFO is required to update the production index");
  }
  const token = btoa(authInfo ?? "username:password");
  const headers = { Authorization: `Basic ${token}` };

  if (process.argv.includes("--check-auth")) {
    const res = await fetch(`${ENDPOINT}/api/fts/index/ready`, {
      headers,
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status !== 204) {
      throw new Error(`Index authentication check failed: HTTP ${res.status}`);
    }
    return;
  }

  const postIds = await getPostIds(CONTENTS_DIR);
  for (const postId of postIds) {
    const post = await getPostById(CONTENTS_DIR, postId);
    const res = await fetch(`${ENDPOINT}/api/fts/upsert`, {
      method: "PUT",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: postId,
        title: post.frontMatter.title,
        content: post.content,
      }),
    });
    if (!res.ok) {
      throw new Error(`Failed to index ${postId}: HTTP ${res.status}`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
