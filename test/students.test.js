import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import jwt from "jsonwebtoken";
import { createApp } from "../server/app.js";

process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-characters";
const secret = process.env.JWT_SECRET;
const students = [];
const uploadsDirectory = await mkdtemp(path.join(os.tmpdir(), "student-management-"));
const server = createApp({ students, uploadsDirectory }).listen(0);
await once(server, "listening");
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const adminCookie = `student_session=${jwt.sign({ sub: "admin-id", role: "admin" }, secret)}`;
const studentCookie = `student_session=${jwt.sign({ sub: "student-id", role: "student" }, secret)}`;

beforeEach(() => students.splice(0));
after(async () => {
  server.close();
  await once(server, "close");
  await rm(uploadsDirectory, { recursive: true, force: true });
});

async function request(url, options = {}) {
  return fetch(`${baseUrl}${url}`, options);
}

function jsonOptions(method, body, cookie = adminCookie) {
  return {
    method,
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

const validStudent = {
  name: "Alex Student",
  email: "alex@example.com",
  age: 20,
  course: "Computer Science",
};

test("protects the directory and restricts writes to administrators", async () => {
  const anonymous = await request("/api/students");
  assert.equal(anonymous.status, 401);

  const forbidden = await request("/api/students", jsonOptions("POST", validStudent, studentCookie));
  assert.equal(forbidden.status, 403);
});

test("validates and completes student create, read, update and delete", async () => {
  const invalid = await request("/api/students", jsonOptions("POST", { name: "Incomplete" }));
  assert.equal(invalid.status, 400);

  const missing = await request("/api/students/missing-id", {
    headers: { Cookie: adminCookie },
  });
  assert.equal(missing.status, 404);

  const created = await request("/api/students", jsonOptions("POST", validStudent));
  assert.equal(created.status, 201);
  const student = await created.json();
  assert.equal(student.name, validStudent.name);
  assert.ok(student.id);

  const list = await request("/api/students", { headers: { Cookie: studentCookie } });
  assert.deepEqual(await list.json(), [student]);

  const byId = await request(`/api/students/${student.id}`, { headers: { Cookie: adminCookie } });
  assert.equal((await byId.json()).id, student.id);

  const updated = await request(
    `/api/students/${student.id}`,
    jsonOptions("PUT", { ...validStudent, course: "Mathematics" }),
  );
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).course, "Mathematics");

  const deleted = await request(`/api/students/${student.id}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(deleted.status, 200);
  assert.deepEqual(await (await request("/api/students", { headers: { Cookie: adminCookie } })).json(), []);
});

test("accepts supported image uploads and rejects unsupported formats", async () => {
  const imageForm = new FormData();
  Object.entries(validStudent).forEach(([key, value]) => imageForm.append(key, String(value)));
  imageForm.append("image", new Blob(["image-data"], { type: "image/png" }), "profile.png");
  const created = await request("/api/students", {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: imageForm,
  });
  assert.equal(created.status, 201);
  const student = await created.json();
  assert.match(student.imageUrl, /^\/uploads\/[\w-]+\.png$/);

  const unsupportedForm = new FormData();
  Object.entries(validStudent).forEach(([key, value]) => unsupportedForm.append(key, String(value)));
  unsupportedForm.append("image", new Blob(["not an image"], { type: "text/plain" }), "note.txt");
  const rejected = await request("/api/students", {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: unsupportedForm,
  });
  assert.equal(rejected.status, 415);
});
