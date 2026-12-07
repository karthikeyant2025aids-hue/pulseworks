import express from "express";

const router = express.Router();

let colleges = [];
let nextId = 1;

// GET - Retrieve all college records
router.get("/", (req, res) => {
    res.status(200).json(colleges);
});

// POST - Add a new college record
router.post("/", (req, res) => {
    const { name, location, department } = req.body;

    if (!name || !location || !department) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const newCollege = {
        id: nextId++,
        name,
        location,
        department
    };

    colleges.push(newCollege);

    res.status(201).json({
        message: "College added successfully",
        college: newCollege
    });
});

// PUT - Update an existing college record
router.put("/:id", (req, res) => {
    const id = Number(req.params.id);

    const college = colleges.find(c => c.id === id);

    if (!college) {
        return res.status(404).json({
            message: "College not found"
        });
    }

    const { name, location, department } = req.body;

    if (!name || !location || !department) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    college.name = name;
    college.location = location;
    college.department = department;

    res.status(200).json({
        message: "College updated successfully",
        college
    });
});

// DELETE - Delete a college record
router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = colleges.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "College not found"
        });
    }

    const deletedCollege = colleges.splice(index, 1);

    res.status(200).json({
        message: "College deleted successfully",
        college: deletedCollege[0]
    });
});

export default router;