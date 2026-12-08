import test from "node:test";
import assert from "node:assert/strict";
import { parseYoutubeVideoId } from "../index.mjs";

test("accepts standard watch URLs", () => {
  assert.equal(parseYoutubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
});

test("accepts short URLs", () => {
  assert.equal(parseYoutubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=42"), "dQw4w9WgXcQ");
});

test("accepts Shorts, live, embed and mobile URLs", () => {
  assert.equal(parseYoutubeVideoId("https://youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(parseYoutubeVideoId("https://youtube.com/live/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(parseYoutubeVideoId("https://youtube.com/embed/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(parseYoutubeVideoId("https://m.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
});

test("rejects malformed IDs and unrelated hosts", () => {
  assert.equal(parseYoutubeVideoId("https://youtube.com/watch?v=short"), null);
  assert.equal(parseYoutubeVideoId("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(parseYoutubeVideoId("javascript:alert(1)"), null);
  assert.equal(parseYoutubeVideoId("not a URL"), null);
  assert.equal(parseYoutubeVideoId("https://youtu.be/aaaaaaaaaaa/extra"), "aaaaaaaaaaa");
});

test("rejects non-string and oversized input", () => {
  assert.equal(parseYoutubeVideoId(null), null);
  assert.equal(parseYoutubeVideoId("x".repeat(2049)), null);
});

import worker from "../index.mjs";

test("health endpoint is public and does not expose configuration", async () => {
  const response = await worker.fetch(new Request("https://studio.example/api/health"), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    service: "matudi-youtube-knowledge-api",
    version: "0.1.0"
  });
});

test("API POST requires a same-origin request", async () => {
  const response = await worker.fetch(
    new Request("https://studio.example/api/intake", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: "https://youtu.be/dQw4w9WgXcQ" })
    }),
    {}
  );
  assert.equal(response.status, 403);
});

test("API POST rejects missing Access JWT", async () => {
  const response = await worker.fetch(
    new Request("https://studio.example/api/intake", {
      method: "POST",
      headers: {
        origin: "https://studio.example",
        "content-type": "application/json"
      },
      body: JSON.stringify({ url: "https://youtu.be/dQw4w9WgXcQ" })
    }),
    { CF_ACCESS_TEAM_DOMAIN: "example.cloudflareaccess.com", CF_ACCESS_AUD: "aud" }
  );
  assert.equal(response.status, 401);
});
