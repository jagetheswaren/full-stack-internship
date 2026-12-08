import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { createServer } from "node:http";
import app from "./app.js";

let server;
let studentsUrl;

beforeAll(async () => {
  server = createServer(app);

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not determine the test server address.");
  }

  studentsUrl = `http://127.0.0.1:${address.port}/students`;
});

afterAll(async () => {
  if (!server) return;

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
});

describe("Student routes", () => {
  test("lists students", async () => {
    const response = await fetch(studentsUrl);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expect.any(Array));
  });

  test("creates a student", async () => {
    const response = await fetch(studentsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Student",
        email: "student@example.test",
      }),
    });
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toMatchObject({
      message: "Student added",
      student: {
        name: "Test Student",
        email: "student@example.test",
      },
    });
    expect(result.student.id).toEqual(expect.any(Number));
  });

  test("rejects a request missing student details", async () => {
    const response = await fetch(studentsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Student" }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Name and email are required",
    });
  });
});
