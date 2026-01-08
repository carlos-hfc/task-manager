import { NextFunction, Request, Response } from "express"

import { UserRole } from "@/generated/prisma/enums"
import { AppError } from "@/utils/app-error"

export function verifyUserRole(...role: UserRole[]) {
  return (request: Request, _: Response, next: NextFunction) => {
    if (!request.user) {
      throw new AppError("Unauthorized", 401)
    }

    if (!role.includes(request.user.role)) {
      throw new AppError("Unauthorized", 401)
    }

    return next()
  }
}
