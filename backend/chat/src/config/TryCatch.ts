import { Request, Response, NextFunction } from "express";

// Wrapper to catch errors from async route handlers/middlewares
// Accepts any handler function that receives (req, res, next)
const TryCatch = (
    handler: (req: Request, res: Response, next: NextFunction) => any
) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Ensure both sync and async handlers are supported
            await Promise.resolve(handler(req, res, next));
        } catch (error: unknown) {
            // Safe extraction of message from unknown error
            const message =
                error && typeof error === "object" && "message" in error
                    ? (error as { message?: string }).message
                    : "Internal Server Error";
            res.status(500).json({ message: message || "Internal Server Error" });
        }
    };
};

export default TryCatch;