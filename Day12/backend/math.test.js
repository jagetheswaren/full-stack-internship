import { expect, test } from "@jest/globals";
import add from "./math.js";

test("adds two numbers", () => {
  expect(add(2, 3)).toBe(5);
});