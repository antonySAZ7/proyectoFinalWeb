import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signToken = (user) => {
  return jwt.sign(
    {
      email: user.email,
      name: user.name
    },
    env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: "7d"
    }
  );
};

