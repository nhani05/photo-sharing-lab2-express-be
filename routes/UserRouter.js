const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name").lean();
    response.status(200).json(users);
  } catch (error) {
    response.status(500).json({ message: "Unable to fetch users list." });
  }
});

router.get("/:id", async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id." });
  }

  try {
    const user = await User.findById(
      id,
      "_id first_name last_name location description occupation",
    ).lean();

    if (!user) {
      return response.status(400).json({ message: "User not found." });
    }

    response.status(200).json(user);
  } catch (error) {
    response.status(500).json({ message: "Unable to fetch user." });
  }
});

module.exports = router;
