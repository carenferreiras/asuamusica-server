import { NextFunction, Request, Response } from "express";
import * as admin from "firebase-admin";

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { authorization } = req.headers;

    if (!authorization) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    const tokenParts = authorization.split("Bearer ");

    const _token = tokenParts[1];

    const decodedToken = await admin.auth().verifyIdToken(_token);

    req.locals = { user: decodedToken };

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Not authorized",
    });
  }
};
