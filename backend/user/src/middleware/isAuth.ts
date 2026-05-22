import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Document } from "mongoose";

export interface IUser extends Document {
    id: string;
    email: string;
    [key: string]: any;
}

export interface AuthenticatedRequest extends Request {
    user?: IUser | null;
}

export const isAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Please Login to access this resource" });
            return;
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
        if (!decoded || !decoded.user) {
            res.status(401).json({ message: "Invalid token. Please login again." });
            return;
        }

        req.user = decoded.user;
        next();

    } catch (error) {
        res.status(401).json({ message: "Unauthorized. Please login to access this resource" });
    }
};