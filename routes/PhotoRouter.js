const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/photosOfUser/:id", async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id." });
  }

  try {
    const user = await User.findById(id, "_id").lean();
    if (!user) {
      return response.status(400).json({ message: "User not found." });
    }

    const [photos, users] = await Promise.all([
      Photo.find({ user_id: id }).lean(),
      User.find({}, "_id first_name last_name").lean(),
    ]);

    const userMap = new Map(users.map((item) => [String(item._id), item]));

    const photoPayload = photos.map((photo) => ({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: (photo.comments || []).map((comment) => {
        const commentUser = userMap.get(String(comment.user_id));

        return {
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          user: commentUser
            ? {
                _id: commentUser._id,
                first_name: commentUser.first_name,
                last_name: commentUser.last_name,
              }
            : null,
        };
      }),
    }));

    response.status(200).json(photoPayload);
  } catch (error) {
    response.status(500).json({ message: "Unable to fetch photos." });
  }
});

module.exports = router;
