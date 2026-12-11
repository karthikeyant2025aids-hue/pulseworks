const { add } = require("../src/calculator");

test("adds 2 and 3 to get 5", () => {
  expect(add(2, 3)).toBe(5);
});

test("adds 10 and 20 to get 30", () => {
  expect(add(10, 20)).toBe(30);
});

test("adds -2 and 2 to get 0", () => {
  expect(add(-2, 2)).toBe(0);
});
