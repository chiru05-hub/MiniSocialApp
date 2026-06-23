const express = require("express");
const router = express.Router();

const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// Create Post with Image Upload
router.post("/", authMiddleware, async (req, res) => {
  try {
    console.log("BODY =", req.body);

    const post = await Post.create({
      user: req.user.id,
      text: req.body?.text || "",
      image: req.body?.image || "",
    });

    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

// Get All Posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Like Post
router.put("/like/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json("Post not found");
    }

    if (!post.likes.includes(req.user.id)) {
      post.likes.push(req.user.id);
    }

    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Comment on Post
router.put("/comment/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json("Post not found");
    }

    post.comments.push({
      username: req.body.username,
      text: req.body.text,
    });

    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Delete Post
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);

    res.json("Post deleted");
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;