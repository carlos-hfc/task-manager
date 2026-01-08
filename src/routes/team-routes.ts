import { Router } from "express"

import { TeamController } from "@/controllers/team-controller"
import { auth } from "@/middlewares/auth"
import { validationSchema } from "@/middlewares/validation-schema"
import { verifyUserRole } from "@/middlewares/verify-user-role"
import { createTeamSchema } from "@/schemas/create-team-schema"

export const teamRoutes = Router()

const teamController = new TeamController()

teamRoutes.use(auth, verifyUserRole("admin"))
teamRoutes.get("/", teamController.index)
teamRoutes.post(
  "/",
  validationSchema({ body: createTeamSchema }),
  teamController.create,
)
