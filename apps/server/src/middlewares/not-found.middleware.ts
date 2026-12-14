import type { Request, Response, NextFunction, RequestHandler } from "express";
import { ApiError } from "../errors/api-error";

export const notFoundHandler: RequestHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(ApiError.notFound("The requested endpoint does not exist."));
};
