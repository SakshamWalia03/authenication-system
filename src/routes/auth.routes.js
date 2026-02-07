const express = require("express");
const {
  register,
  login,
  protectedRoute,
} = require("../controllers/auth.controllers");

const authRouter = express.Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/protected", protectedRoute);

module.exports = authRouter;