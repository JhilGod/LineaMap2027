import jwt from "jsonwebtoken";
import { configs } from "../config/index.js";

export const signToken = (payload) => {
  return jwt.sign(payload, configs.jwt.secret, {
    expiresIn: configs.jwt.expiresIn,
  });
};

export const verifyToken = (token) => {
  return jwt.verify(token, configs.jwt.secret);
};