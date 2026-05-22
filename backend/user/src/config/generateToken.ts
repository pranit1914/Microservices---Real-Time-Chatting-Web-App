import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import user from "../routes/user.js";

dotenv.config();    

const JWT_SECRET = process.env.JWT_SECRET as string;

export const generateToken = (user:any) => {
    return jwt.sign({user}, JWT_SECRET, { expiresIn: "15d" });
};

