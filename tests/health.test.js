import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("Health endpoint", () => {
  it("should return a healthy status", async () => {
    const response = await fetch("http://localhost/health");

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.status, "OK");
    assert.equal(data.database, "Connected");
  });

  it("should fail intentionally for CI demonstration", () => {
    assert.equal(1, 2);
  });
});
