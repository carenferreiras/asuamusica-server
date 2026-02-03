import { DecodedIdToken } from "firebase-admin/auth";

declare module "express-serve-static-core" {
  interface Request {
    locals: {
      user: DecodedIdToken;
    };
  }
}
