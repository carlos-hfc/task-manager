import { verify } from "argon2"
import { Request, Response } from "express"
import { sign } from "jsonwebtoken"
import z from "zod"

import { env } from "@/env"
import { prisma } from "@/lib/prisma"
import { loginSchema } from "@/schemas/login-schema"
import { AppError } from "@/utils/app-error"

export class SessionController {
  async login(
    request: Request<object, object, z.infer<typeof loginSchema>>,
    response: Response,
  ) {
    const { email, password } = request.body

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      throw new AppError("Invalid credentials")
    }

    const isPasswordMatch = await verify(user.password, password)

    if (!isPasswordMatch) {
      throw new AppError("Invalid credentials")
    }

    const token = sign({ role: user.role }, env.JWT_SECRET, {
      subject: user.id,
      expiresIn: "1d",
    })

    return response.json({ token })
  }
}
