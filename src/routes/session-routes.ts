import { Router } from "express"

import { SessionController } from "@/controllers/session-controller"
import { validationSchema } from "@/middlewares/validation-schema"
import { loginSchema } from "@/schemas/login-schema"

export const sessionRoutes = Router()

const sessionController = new SessionController()

sessionRoutes.post(
  "/login",
  validationSchema({ body: loginSchema }),
  sessionController.login,
)
