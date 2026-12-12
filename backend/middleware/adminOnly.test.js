import assert from "node:assert/strict";
import test from "node:test";
import adminOnly from "./adminOnly.js";

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("adminOnly permits an admin", () => {
  const response = createResponse();
  let nextCalled = false;

  adminOnly({ user: { role: "admin" } }, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(response.statusCode, 200);
});

test("adminOnly rejects a voter", () => {
  const response = createResponse();
  let nextCalled = false;

  adminOnly({ user: { role: "voter" } }, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(response.statusCode, 403);
  assert.match(response.body.message, /admin access is required/i);
});
