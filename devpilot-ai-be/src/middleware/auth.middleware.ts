import { NextFunction, Request, Response } from "express";
import { verify } from "jsonwebtoken";
import { SECRET_KEY } from "@/config";
import { UnauthorizedException } from "@/exceptions";
import { DataStoredInToken } from "@/interfaces/auth.interface";
import prisma from "@/db/prisma.client";
import { logger } from "@/utils/logger";

// GET AUTHORIZATION TOKEN FROM REQUEST
const getAuthorization = (req: Request) => {
  const cookie = req.cookies?.["Authorization"];
  if (cookie) return cookie;

  const header = req.header("Authorization");
  if (header) return header.split("Bearer ")[1];

  return null;
};

// AUTHENTICATION MIDDLEWARE
export const AuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authorization = getAuthorization(req);

    if (!authorization) {
      logger.warn({ path: req.path }, "Authentication token missing");
      throw new UnauthorizedException("Authentication token missing");
    }

    const { userId } = verify(
      authorization,
      SECRET_KEY!
    ) as unknown as DataStoredInToken;
    const findUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!findUser) {
      logger.warn({ userId }, "User not found for token");
      throw new UnauthorizedException("Invalid authentication token");
    }

    req.user = {
      id: findUser.id,
      email: findUser.email!,
      name: findUser.name!,
    };

    logger.debug({ userId: findUser.id, path: req.path }, "User authenticated");
    next();
  } catch (error) {
    if (error instanceof UnauthorizedException) {
      next(error);
    } else {
      logger.error({ error, path: req.path }, "Authentication failed");
      next(new UnauthorizedException("Wrong authentication token"));
    }
  }
};
