import { hash } from "argon2"
import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import { createAccountSchema } from "@/schemas/create-account-schema"
import { AppError } from "@/utils/app-error"

export class UserController {
  async register(
    request: Request<object, object, z.infer<typeof createAccountSchema>>,
    response: Response,
  ) {
    const { email, name, password } = request.body

    const userExists = await prisma.user.findUnique({
      where: { email },
    })

    if (userExists) {
      throw new AppError("User already exists")
    }

    const passwordHash = await hash(password)

    const { id: userId } = await prisma.user.create({
      data: {
        email,
        name,
        password: passwordHash,
        role: "member",
      },
    })

    return response.status(201).json({
      userId,
    })
  }
}
