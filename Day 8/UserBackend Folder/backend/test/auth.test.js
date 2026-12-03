import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

const { default: app } = await import("../server.js");
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

function tokenFor(role) {
  return jwt.sign({ role }, process.env.JWT_SECRET, {
    subject: "test-user-id",
    expiresIn: "1m",
  });
}

test("home route and role-protected routes respond as expected", async () => {
  const home = await fetch(`${baseUrl}/home`);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), "Welcome");

  const unauthenticated = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthenticated.status, 401);

  const userAccess = await fetch(`${baseUrl}/api/auth/admin`, {
    headers: { Cookie: `token=${tokenFor("user")}` },
  });
  assert.equal(userAccess.status, 403);

  const adminAccess = await fetch(`${baseUrl}/api/auth/admin`, {
    headers: { Cookie: `token=${tokenFor("admin")}` },
  });
  assert.equal(adminAccess.status, 200);

  const invalidToken = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: "token=invalid" },
  });
  assert.equal(invalidToken.status, 401);
});

test("registration validates input and prevents public admin registration", async () => {
  const invalidRegistration = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test", email: "bad-email", age: 20, password: "password" }),
  });
  assert.equal(invalidRegistration.status, 400);

  const adminRegistration = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Admin",
      email: "admin@example.com",
      age: 20,
      password: "password123",
      role: "admin",
    }),
  });
  assert.equal(adminRegistration.status, 403);
});

test("registration hashes passwords and login issues a verified cookie", async () => {
  const originalFindOne = User.findOne;
  const originalFindById = User.findById;
  const originalCreate = User.create;
  const users = [];

  User.findOne = ({ email }) => {
    const user = users.find((candidate) => candidate.email === email) || null;
    return {
      then: (resolve, reject) => Promise.resolve(user).then(resolve, reject),
      select: () => Promise.resolve(user),
    };
  };
  User.create = async (details) => {
    const user = { ...details, _id: `test-user-${users.length + 1}` };
    users.push(user);
    return user;
  };
  User.findById = async (id) => users.find((candidate) => candidate._id === id) || null;

  try {
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        age: 24,
        password: "correct-horse",
        role: "user",
      }),
    });
    assert.equal(registration.status, 201);
    const registrationBody = await registration.json();
    assert.equal(registrationBody.user.role, "user");
    assert.equal("password" in registrationBody.user, false);
    assert.equal(await bcrypt.compare("correct-horse", users[0].password), true);

    const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "TEST@example.com",
        age: 24,
        password: "correct-horse",
      }),
    });
    assert.equal(duplicate.status, 409);

    const invalidLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "incorrect" }),
    });
    assert.equal(invalidLogin.status, 401);

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "TEST@example.com", password: "correct-horse" }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/i);

    const currentUser = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookie.split(";")[0] },
    });
    assert.equal(currentUser.status, 200);
    assert.deepEqual(await currentUser.json(), {
      id: "test-user-1",
      name: "Test User",
      age: 24,
      email: "test@example.com",
      role: "user",
    });

    const logout = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie.split(";")[0] },
    });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get("set-cookie"), /^token=;/i);
    assert.match(logout.headers.get("set-cookie"), /Expires=/i);
  } finally {
    User.findOne = originalFindOne;
    User.findById = originalFindById;
    User.create = originalCreate;
  }
});
