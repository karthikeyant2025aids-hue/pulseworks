import request from "supertest";
import app from "../server.js";

test("GET - Retrieve all students", async () => {
    const response = await request(app).get("/api/students");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
});

test("POST - Create a student", async () => {
    const response = await request(app)
        .post("/api/students")
        .send({
            name: "Karthik",
            email: "karthik@gmail.com"
        });

    expect(response.status).toBe(201);
    expect(response.body.student).toMatchObject({
        name: "Karthik",
        email: "karthik@gmail.com"
    });
});

test("POST - Reject a student with missing fields", async () => {
    const response = await request(app)
        .post("/api/students")
        .send({ name: "Incomplete Student" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name and email are required");
});