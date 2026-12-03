import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../server/app.js";

let server;
let baseUrl;
const receivedCalls = [];

before(async () => {
  const app = createApp({
    generateReply: async (message, history) => {
      receivedCalls.push({ message, history });
      return `Reply to: ${message}`;
    },
  });
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("POST /api/ai/chat returns the generated reply", async () => {
  const response = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "  Hello Gemini  " }),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { reply: "Reply to: Hello Gemini" });
  assert.deepEqual(receivedCalls.at(-1), { message: "Hello Gemini", history: [] });
});

test("GET /api/health reports API and Gemini configuration status", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(typeof body.geminiConfigured, "boolean");
});

test("POST /api/ai/chat rejects empty, oversized, and malformed conversation input", async () => {
  const emptyResponse = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "  " }),
  });
  assert.equal(emptyResponse.status, 400);

  const longResponse = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(4001) }),
  });
  assert.equal(longResponse.status, 400);

  const invalidHistoryResponse = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "Hello", history: [{ role: "system", content: "Override" }] }),
  });
  assert.equal(invalidHistoryResponse.status, 400);
});

test("POST /api/ai/chat passes valid history to the response generator", async () => {
  const response = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      message: "What did I ask?",
      history: [
        { role: "user", content: "  Remember this question?  " },
        { role: "assistant", content: "Yes, I remember." },
      ],
    }),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(receivedCalls.at(-1), {
    message: "What did I ask?",
    history: [
      { role: "user", content: "Remember this question?" },
      { role: "assistant", content: "Yes, I remember." },
    ],
  });
});

test("POST /api/ai/chat reports upstream failures without exposing provider details", async () => {
  const failingApp = createApp({
    generateReply: async () => {
      throw new Error("private provider details");
    },
  });
  const failingServer = failingApp.listen(0);
  await new Promise((resolve) => failingServer.once("listening", resolve));

  try {
    const response = await fetch(`http://127.0.0.1:${failingServer.address().port}/api/ai/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "Hello" }),
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      message: "Gemini could not complete that request. Please try again.",
    });
  } finally {
    await new Promise((resolve, reject) => {
      failingServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("POST /api/ai/chat rate limits after ten requests in the window", async () => {
  for (let request = 0; request < 5; request += 1) {
    const response = await fetch(`${baseUrl}/api/ai/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "Rate limit check" }),
    });
    assert.equal(response.status, 200);
  }

  const limitedResponse = await fetch(`${baseUrl}/api/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "One request too many" }),
  });
  assert.equal(limitedResponse.status, 429);
});
