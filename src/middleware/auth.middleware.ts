import type { NextFunction, Request, Response } from "express"
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/en";


declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

const authRole = {
    attendee:"attendee",
    organizer:"organizer"
 } as const

type AuthRole = typeof authRole[keyof typeof authRole];

const authMiddleWare = (...roles: AuthRole[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    success: false,
                    message: "unauthorized access"
                });
            }

            const token = authHeader.split(" ")[1];
            const secret = config.jwtSecret;

            if (!token || !secret) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token"
                });
            }

            const decode = jwt.verify(token, secret) as JwtPayload;



            console.log(decode)
            req.user = decode;

            if (!roles.length || roles.includes(req.user.role)) {
                return next();
            }

            return res.status(403).json({
                success: false,
                message: "forbidden"
            });
        } catch (error) {
            console.log(error);
            return res.status(401).json({
                success: false,
                message: "unauthorized access"
            });
        }
    };
};


export default authMiddleWare;