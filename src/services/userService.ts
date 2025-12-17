import { v4 as uuidv4 } from "uuid";
import { insertUser, findUser, findEmail, removeUser } from "../repositories/userRepo";
import {
  AuthenticateUserInput,
  GetUserEmailInput,
  GetUserUsernameInput,
  PostUserInput,
  GetUserInput,
  DeleteUserInput,
} from "../types/userTypes";
import { hashPassword, validatePassword } from "../utils/password";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const postUser = async (data: PostUserInput) => {
  console.log("Post User Service", data);
  // Validate minimal required fields
  if (!data.email || !data.password) {
    throw new Error("Missing required fields");
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Trim all string fields except password
  data.email = data.email.trim().toLowerCase();

  const { success: emailTaken } = await isEmailTaken({ email: data.email });

  if (!emailRegex.test(data.email)) {
    throw new Error("Invalid email format");
  }

  if (emailTaken) {
    throw new Error("Email already taken");
  }

  const { success: isPasswordValid, message } = validatePassword(data.password);

  if (!isPasswordValid) {
    throw new Error(message);
  }

  // Generate UUID and hashed password
  const passwordHash = await hashPassword(data.password);

  // Call repository to persist
  await insertUser({
    email: data.email,
    passwordHash,
  });

  return { success: true, message: "User created successfully." };
};

export const isEmailTaken = async (
  data: GetUserEmailInput
): Promise<{ success: boolean; message: string }> => {
  if (!data.email) {
    throw new Error("Email is required");
  }

  const [row] = await findEmail(data.email);
  if (!row) {
    return { success: false, message: "Email not taken" };
  }
  return { success: true, message: "Email already taken" };
};

// export const isUsernameTaken = async (data: GetUserUsernameInput) => {
//   if (!data.username) {
//     throw new Error("Username is required");
//   }

//   const [row] = await findUsername(data.username);
//   if (!row) {
//     return { success: false, message: "Username not taken" };
//   }
//   return { success: true, message: "Username already taken" };
// };

//Returns all the db info it is for testing purposes right now
export const getUser = async (data: GetUserInput) => {
  if (!data.email) {
    throw new Error("Missing required fields");
  }

  const user = await findUser(data);

  if (!user || (user as any[]).length === 0) {
    throw new Error("User not found");
  }

  return { success: true, user };
};

export const authenticateUser = async (data: AuthenticateUserInput) => {
  const { email, password } = data;

  if (!email) {
    throw new Error("Missing email");
  }

  if (!password) {
    throw new Error("Password is required");
  }

  // Get user by email or username
  const result = await findUser({ email });

  const user = result;
  if (!user) {
    throw new Error("User not found");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign(
    { userId: user.userId, username: user.username, email: user.email },
    "superSecret",
    { expiresIn: "1h" }
  );

  // Optional: remove passwordHash before returning
  delete user.passwordHash;
  const expiresAt = Date.now() + 60 * 60 * 1000;

  return { success: true, user, token, expiresAt };
};

export const deleteUser = async (email: string) => {
  if (!email) {
    throw new Error("Missing email");
  }

  await removeUser(email);

  return { success: true, message: "User deleted successfully." };
};
