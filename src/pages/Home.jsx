import { useEffect, useState } from "react";
import api from "../api";

function Home() {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [commentText, setCommentText] = useState({});
  const [darkMode, setDarkMode] = useState(
   localStorage.getItem("darkMode") === "true"
  );
  const [editingPost, setEditingPost] = useState(null);
  const [editText, setEditText] = useState("");

  const username = localStorage.getItem("username");

  const fetchPosts = async () => {
    try {
      const res = await api.get("/posts");
      setPosts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const createPost = async () => {
    if (!text.trim() && !image.trim()) {
      return alert("Post cannot be empty");
    }

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/posts",
        {
          text,
          image,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setText("");
      setImage("");
      fetchPosts();
    } catch (err) {
      console.log(err);
    }
  };

  const likePost = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/posts/like/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchPosts();
    } catch (err) {
      console.log(err);
    }
  };

  const addComment = async (postId) => {
    if (!commentText[postId]?.trim()) {
      return alert("Comment cannot be empty");
    }
    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/posts/comment/${postId}`,
        {
          username,
          text: commentText[postId],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCommentText({
        ...commentText,
        [postId]: "",
      });

      fetchPosts();
    } catch (err) {
      console.log(err);
    }
  };

  const updatePost = async (id) => {
  if (!editText.trim()) {
    return alert("Post text cannot be empty");
  }

  try {
    const token = localStorage.getItem("token");

    await api.put(
      `/posts/${id}`,
      {
        text: editText,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setEditingPost(null);
    setEditText("");
    fetchPosts();
  } catch (err) {
    console.log(err);
  }
};

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/";
      return;
    }

    fetchPosts();
  }, []);
  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  return (
    <div
      className="container-fluid min-vh-100 py-4"
      style={{
        background: darkMode
          ? "#121212"
          : "linear-gradient(to right, #e3f2fd, #f8f9fa)",
        color: darkMode ? "white" : "black",
      }}
    >
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-bold text-primary">
               Mini Social Media
            </h1>
            <h5>
              Welcome, {username || "User"}
            </h5>
          </div>

          <div>
            <button
              className="btn btn-dark me-2"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            <button
              className="btn btn-danger"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Create Post */}
        <div
          className={`card shadow-lg mb-4 ${
            darkMode ? "bg-dark text-white" : ""
          }`}
        >
          <div className="card-body">
            <h4>Create Post</h4>

            <input
              type="text"
              className="form-control mb-3"
              placeholder="What's on your mind?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <input
              type="text"
              className="form-control mb-3"
              placeholder="Paste image URL (optional)"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />

            <button
              className="btn btn-primary"
              onClick={createPost}
            >
              Post
            </button>
          </div>
        </div>

        {/* Posts */}
        <h3 className="mb-3">Latest Posts</h3>

        {posts.map((post) => (
          <div
            key={post._id}
            className={`card shadow-lg mb-4 border-0 ${
              darkMode ? "bg-dark text-white" : ""
            }`}
          >
            <div className="card-body">
              {/* User Info */}
              <div className="d-flex justify-content-between align-items-start">
                <div className="d-flex align-items-center">
                  <div
                    style={{
                      width: "45px",
                      height: "45px",
                      borderRadius: "50%",
                      backgroundColor: "#0d6efd",
                      color: "white",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontWeight: "bold",
                      fontSize: "20px",
                      marginRight: "10px",
                    }}
                  >
                    {(post.user?.username || "U")[0].toUpperCase()}
                  </div>

                  <div>
                    <h5 className="fw-bold m-0">
                      {post.user?.username || "Unknown User"}
                    </h5>

                    <small className="text-muted">
                      {new Date(
                        post.createdAt
                      ).toLocaleString()}
                    </small>
                  </div>
                </div>

                {username === post.user?.username && (
                <div>
    <button
      className="btn btn-sm btn-outline-primary me-2"
      onClick={() => {
        setEditingPost(post._id);
        setEditText(post.text);
      }}
    >
      ✏️ Edit
    </button>

    <button
      className="btn btn-sm btn-outline-danger"
      onClick={() => deletePost(post._id)}
    >
      🗑 Delete
    </button>
  </div>
)}
              </div>

              {/* Post Text */}
              {editingPost === post._id ? (
  <div className="mt-3">
    <input
      type="text"
      className="form-control mb-2"
      value={editText}
      onChange={(e) => setEditText(e.target.value)}
    />

    <button
      className="btn btn-success btn-sm me-2"
      onClick={() => updatePost(post._id)}
    >
      Save
    </button>

    <button
      className="btn btn-secondary btn-sm"
      onClick={() => {
        setEditingPost(null);
        setEditText("");
      }}
    >
      Cancel
    </button>
  </div>
) : (
  post.text && (
    <p className="mt-3 fs-5">
      {post.text}
    </p>
  )
)}

              {/* Image */}
              {post.image && (
                <img
                  src={post.image}
                  alt="post"
                  className="img-fluid rounded mb-3"
                  style={{
                    width: "100%",
                    maxHeight: "450px",
                    objectFit: "cover",
                  }}
                />
              )}

              {/* Likes */}
              <button
                className="btn btn-outline-primary mb-3"
                onClick={() => likePost(post._id)}
              >
                ❤️ Like ({post.likes.length})
              </button>

              <hr />

              {/* Comments */}
              <h6>Comments</h6>

              {post.comments.length === 0 ? (
                <p className="text-muted">
                  No comments yet
                </p>
              ) : (
                post.comments.map((comment, index) => (
                  <div key={index} className="mb-2">
                    <strong>{comment.username}</strong>:{" "}
                    {comment.text}
                  </div>
                ))
              )}

              <div className="d-flex mt-3">
                <input
                  type="text"
                  className="form-control me-2"
                  placeholder="Write a comment..."
                  value={commentText[post._id] || ""}
                  onChange={(e) =>
                    setCommentText({
                      ...commentText,
                      [post._id]: e.target.value,
                    })
                  }
                />

                <button
                  className="btn btn-success"
                  onClick={() => addComment(post._id)}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;