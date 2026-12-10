import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { createServer } from "node:http";
import app from "./app.js";

let server;
let collegesUrl;

beforeAll(async () => {
  server = createServer(app);

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not determine the test server address.");
  }

  collegesUrl = `http://127.0.0.1:${address.port}/colleges`;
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

async function sendJson(url, method, data) {
  return fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
}

describe("College routes", () => {
  test("GET /colleges returns an array", async () => {
    const response = await fetch(collegesUrl);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expect.any(Array));
  });

  test("POST, PUT, and DELETE manage a college record", async () => {
    const createResponse = await sendJson(collegesUrl, "POST", {
      name: "  Example College  ",
      location: "  Chennai  ",
    });
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(created).toMatchObject({
      message: "College added",
      college: {
        name: "Example College",
        location: "Chennai",
      },
    });
    expect(created.college.id).toEqual(expect.any(String));

    const id = created.college.id;
    const listed = await (await fetch(collegesUrl)).json();
    expect(listed).toContainEqual(created.college);

    const updateResponse = await sendJson(`${collegesUrl}/${id}`, "PUT", {
      name: "Updated College",
      location: "Bengaluru",
    });
    const updated = await updateResponse.json();

    expect(updateResponse.status).toBe(200);
    expect(updated.college).toMatchObject({
      id,
      name: "Updated College",
      location: "Bengaluru",
    });

    const deleteResponse = await fetch(`${collegesUrl}/${id}`, {
      method: "DELETE",
    });
    const deleted = await deleteResponse.json();

    expect(deleteResponse.status).toBe(200);
    expect(deleted).toMatchObject({
      message: "College deleted",
      college: { id },
    });

    const remaining = await (await fetch(collegesUrl)).json();
    expect(remaining).not.toContainEqual(
      expect.objectContaining({ id }),
    );
  });

  test("POST and PUT reject missing or blank fields", async () => {
    const postResponse = await sendJson(collegesUrl, "POST", {
      name: "Example College",
      location: " ",
    });
    expect(postResponse.status).toBe(400);
    expect(await postResponse.json()).toEqual({
      message: "Name and location are required",
    });

    const putResponse = await sendJson(
      `${collegesUrl}/missing-id`,
      "PUT",
      { name: "Example College" },
    );
    expect(putResponse.status).toBe(400);
  });

  test("PUT and DELETE return 404 for an unknown college ID", async () => {
    const updateResponse = await sendJson(
      `${collegesUrl}/missing-id`,
      "PUT",
      { name: "Example College", location: "Chennai" },
    );
    expect(updateResponse.status).toBe(404);
    expect(await updateResponse.json()).toEqual({
      message: "College not found",
    });

    const deleteResponse = await fetch(
      `${collegesUrl}/missing-id`,
      { method: "DELETE" },
    );
    expect(deleteResponse.status).toBe(404);
    expect(await deleteResponse.json()).toEqual({
      message: "College not found",
    });
  });
});
