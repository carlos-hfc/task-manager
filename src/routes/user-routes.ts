import { Router } from "express"

import { UserController } from "@/controllers/user-controller"
import { validationSchema } from "@/middlewares/validation-schema"
import { createAccountSchema } from "@/schemas/create-account-schema"

export const userRoutes = Router()

const userController = new UserController()

userRoutes.post(
  "/",
  validationSchema({ body: createAccountSchema }),
  userController.register,
)
