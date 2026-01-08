import { Router } from "express"

import { TeamController } from "@/controllers/team-controller"
import { auth } from "@/middlewares/auth"
import { validationSchema } from "@/middlewares/validation-schema"
import { verifyUserRole } from "@/middlewares/verify-user-role"
import {
  addTeamMemberBodySchema,
  addTeamMemberParamsSchema,
} from "@/schemas/add-member-team-schema"
import { createTeamSchema } from "@/schemas/create-team-schema"
import { deleteTeamSchema } from "@/schemas/delete-team-schema"
import {
  removeTeamMemberBodySchema,
  removeTeamMemberParamsSchema,
} from "@/schemas/remove-member-team-schema"
import { showTeamMembersSchema } from "@/schemas/show-team-members-schema"
import {
  updateTeamBodySchema,
  updateTeamParamsSchema,
} from "@/schemas/update-team-schema"

export const teamRoutes = Router()

const teamController = new TeamController()

teamRoutes.use(auth, verifyUserRole("admin"))
teamRoutes.get("/", teamController.index)
teamRoutes.get(
  "/:teamId",
  validationSchema({
    params: showTeamMembersSchema,
  }),
  teamController.show,
)
teamRoutes.post(
  "/",
  validationSchema({ body: createTeamSchema }),
  teamController.create,
)
teamRoutes.put(
  "/:teamId",
  validationSchema({
    body: updateTeamBodySchema,
    params: updateTeamParamsSchema,
  }),
  teamController.update,
)
teamRoutes.delete(
  "/:teamId",
  validationSchema({
    params: deleteTeamSchema,
  }),
  teamController.remove,
)
teamRoutes.patch(
  "/:teamId/add-member",
  validationSchema({
    params: addTeamMemberParamsSchema,
    body: addTeamMemberBodySchema,
  }),
  teamController.addMember,
)
teamRoutes.patch(
  "/:teamId/remove-member",
  validationSchema({
    params: removeTeamMemberParamsSchema,
    body: removeTeamMemberBodySchema,
  }),
  teamController.removeMember,
)
