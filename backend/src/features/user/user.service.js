import { User } from "./user.model.js";
import generateToken from "./generateToken.js";

export const registerUser = async (payload) => {
  const { name, email, password, phone } = payload;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error("User already exists with this email");

  const user = await User.create({ name, email, password, phone });

  const token = generateToken(user._id);

  return { user, token };
};

export const loginUser = async (payload) => {
  const { email, password } = payload;
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new Error("Invalid email or password");

  if (!user.isActive)
    throw new Error("User account is inactive. Please contact support.");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error("Invalid email or password");

  const token = generateToken(user._id);

  user.password = undefined;
  return { user, token };
};

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");
  return user;
};

export const updateUserProfile = async (userId, payload) => {
  const user = await User.findByIdAndUpdate(userId, payload, {
    new: true,
    runValidators: true,
  });

  if (!user) throw new Error("User not found");
  return user;
};
