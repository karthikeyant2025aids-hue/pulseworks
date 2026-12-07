import request from "supertest";
import app from "../server.js";

test("GET - Retrieve all colleges", async () => {
    const response = await request(app).get("/api/colleges");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
});

test("POST - Create a college", async () => {
    const response = await request(app)
        .post("/api/colleges")
        .send({
            name: "ABC Engineering College",
            location: "Coimbatore",
            department: "AI & DS"
        });

    expect(response.status).toBe(201);
    expect(response.body.college).toMatchObject({
        name: "ABC Engineering College",
        location: "Coimbatore",
        department: "AI & DS"
    });
});

test("POST - Reject a college with missing fields", async () => {
    const response = await request(app)
        .post("/api/colleges")
        .send({ name: "Incomplete College" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("All fields are required");
});

test("PUT - Update an existing college", async () => {
    const created = await request(app)
        .post("/api/colleges")
        .send({
            name: "ABC College",
            location: "Chennai",
            department: "CSE"
        });

    const id = created.body.college.id;
    const response = await request(app)
        .put(`/api/colleges/${id}`)
        .send({
            name: "XYZ College",
            location: "Coimbatore",
            department: "AI & DS"
        });

    expect(response.status).toBe(200);
    expect(response.body.college.name).toBe("XYZ College");
});

test("PUT - Reject an unknown college", async () => {
    const response = await request(app)
        .put("/api/colleges/99999")
        .send({
            name: "Unknown College",
            location: "Chennai",
            department: "CSE"
        });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("College not found");
});

test("DELETE - Delete an existing college", async () => {
    const created = await request(app)
        .post("/api/colleges")
        .send({
            name: "College to Delete",
            location: "Chennai",
            department: "CSE"
        });

    const response = await request(app)
        .delete(`/api/colleges/${created.body.college.id}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("College deleted successfully");
});

test("DELETE - Return not found for an unknown college", async () => {
    const response = await request(app).delete("/api/colleges/99999");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("College not found");
});