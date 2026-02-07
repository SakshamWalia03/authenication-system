const userModel = require("../models/user.models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const sanitizeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const isUserAlreadyExist = await userModel.findOne({ email });
    if (isUserAlreadyExist) {
      return res.status(409).json({
        message: "User already exists with this email address",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("jwt-token", token, { httpOnly: true });

    res.status(201).json({
      message: "User registered",
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email or password missing",
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("jwt-token", token, { httpOnly: true });

    res.status(200).json({
      message: "User logged in",
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
};

// PROTECTED
const protectedRoute = async (req, res) => {
  const token = req.cookies["jwt-token"];

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.status(200).json({
      message: "This is a protected route",
      userId: decoded.id,
    });
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = {
  register,
  login,
  protectedRoute,
};