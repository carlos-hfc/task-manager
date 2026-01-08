import { NextFunction, Request, Response } from "express"

import { prisma } from "@/lib/prisma"
import { AppError } from "@/utils/app-error"

export async function getCurrentUser(
  request: Request,
  _: Response,
  next: NextFunction,
) {
  try {
    if (!request.user) {
      throw new AppError("Unauthorized", 401)
    }

    const { id } = request.user

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })

    if (!user) {
      throw new AppError("Unauthorized", 401)
    }

    request.getCurrentUser = user

    return next()
  } catch (error) {
    next(error)
  }
}
