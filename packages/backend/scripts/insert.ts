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
  const postIds = await getPostIds(CONTENTS_DIR);
  const authInfo = process.env.AUTH_INFO;
  if (WORKER_ENV === "production" && !authInfo) {
    throw new Error("AUTH_INFO is required to update the production index");
  }
  const token = btoa(authInfo ?? "username:password");
  for (const postId of postIds) {
    const post = await getPostById(CONTENTS_DIR, postId);
    const res = await fetch(`${ENDPOINT}/api/fts/upsert`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${token}`,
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
