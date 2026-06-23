const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header("Authorization");

    if (!token) {
      return res.status(401).json("Access Denied");
    }

    const verified = jwt.verify(
      token.replace("Bearer ", ""),
      process.env.JWT_SECRET
    );

    req.user = verified;
    next();
  } catch (err) {
    res.status(401).json("Invalid Token");
  }
};

module.exports = authMiddleware;