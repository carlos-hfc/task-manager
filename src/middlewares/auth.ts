import { NextFunction, Request, Response } from "express"
import { verify } from "jsonwebtoken"

import { env } from "@/env"
import { UserRole } from "@/generated/prisma/enums"
import { AppError } from "@/utils/app-error"

interface TokenPayload {
  role: UserRole
  sub: string
}

export function auth(request: Request, _: Response, next: NextFunction) {
  try {
    const auth = request.headers.authorization

    if (!auth) {
      throw new AppError("Unathorized", 401)
    }

    const [, token] = auth.split(" ")

    const { role, sub: id } = verify(token, env.JWT_SECRET) as TokenPayload

    request.user = {
      id,
      role,
    }

    return next()
  } catch (error) {
    throw new AppError("Unauthorized", 401)
  }
}
