import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.json({ success: false, message: "Missing Details" });
    if (!validator.isEmail(email))
      return res.json({ success: false, message: "Please enter a valid email" });
    if (password.length < 8)
      return res.json({ success: false, message: "Password must be at least 8 characters" });

    const exists = await userModel.findOne({ email: email.toLowerCase() });
    if (exists) return res.json({ success: false, message: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      name,
      email: email.toLowerCase(),
      password: passwordHash,
    });

    res.json({ success: true, token: createToken(user._id.toString()), user: {
      id: user._id, name: user.name, email: user.email, image: user.image,
      phone: user.phone, address: user.address, gender: user.gender, dob: user.dob
    }});
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email: email?.toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.json({ success: false, message: "Invalid email or password" });

    res.json({ success: true, token: createToken(user._id.toString()), user: {
      id: user._id, name: user.name, email: user.email, image: user.image,
      phone: user.phone, address: user.address, gender: user.gender, dob: user.dob
    }});
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, gender, dob } = req.body;
    const user = await userModel.findByIdAndUpdate(
      req.userId,
      { name, phone, address, gender, dob },
      { new: true, runValidators: true }
    ).select("-password");
    res.json({ success: true, message: "Profile updated", user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export { registerUser, loginUser, getProfile, updateProfile };
