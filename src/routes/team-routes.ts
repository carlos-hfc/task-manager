import { Router } from "express"

import { TaskController } from "@/controllers/task-controller"
import { TeamController } from "@/controllers/team-controller"
import { auth } from "@/middlewares/auth"
import { getCurrentUser } from "@/middlewares/get-current-user"
import { validationSchema } from "@/middlewares/validation-schema"
import { verifyUserRole } from "@/middlewares/verify-user-role"
import {
  addTeamMemberBodySchema,
  addTeamMemberParamsSchema,
} from "@/schemas/add-member-team-schema"
import {
  assignTaskBodySchema,
  assignTaskParamsSchema,
} from "@/schemas/assign-task-schema"
import {
  createTaskBodySchema,
  createTaskParamsSchema,
} from "@/schemas/create-task-schema"
import { createTeamSchema } from "@/schemas/create-team-schema"
import { deleteTaskSchema } from "@/schemas/delete-task-schema"
import { deleteTeamSchema } from "@/schemas/delete-team-schema"
import { getHistoryTaskSchema } from "@/schemas/get-history-task-schema"
import {
  getTasksParamsSchema,
  getTasksQuerySchema,
} from "@/schemas/get-tasks-schema"
import {
  removeTeamMemberBodySchema,
  removeTeamMemberParamsSchema,
} from "@/schemas/remove-member-team-schema"
import { showTeamMembersSchema } from "@/schemas/show-team-members-schema"
import {
  updateTaskBodySchema,
  updateTaskParamsSchema,
} from "@/schemas/update-task-schema"
import {
  updateTaskStatusBodySchema,
  updateTaskStatusParamsSchema,
} from "@/schemas/update-task-status-schema"
import {
  updateTeamBodySchema,
  updateTeamParamsSchema,
} from "@/schemas/update-team-schema"

export const teamRoutes = Router()

const teamController = new TeamController()
const taskController = new TaskController()

teamRoutes.use(auth)
teamRoutes.get("/", verifyUserRole("admin"), teamController.index)
teamRoutes.get(
  "/:teamId",
  verifyUserRole("admin"),
  validationSchema({
    params: showTeamMembersSchema,
  }),
  teamController.show,
)
teamRoutes.post(
  "/",
  verifyUserRole("admin"),
  validationSchema({ body: createTeamSchema }),
  teamController.create,
)
teamRoutes.put(
  "/:teamId",
  verifyUserRole("admin"),
  validationSchema({
    body: updateTeamBodySchema,
    params: updateTeamParamsSchema,
  }),
  teamController.update,
)
teamRoutes.delete(
  "/:teamId",
  verifyUserRole("admin"),
  validationSchema({
    params: deleteTeamSchema,
  }),
  teamController.remove,
)
teamRoutes.patch(
  "/:teamId/add-member",
  verifyUserRole("admin"),
  validationSchema({
    params: addTeamMemberParamsSchema,
    body: addTeamMemberBodySchema,
  }),
  teamController.addMember,
)
teamRoutes.patch(
  "/:teamId/remove-member",
  verifyUserRole("admin"),
  validationSchema({
    params: removeTeamMemberParamsSchema,
    body: removeTeamMemberBodySchema,
  }),
  teamController.removeMember,
)
teamRoutes.post(
  "/:teamId/tasks",
  verifyUserRole("admin", "member"),
  getCurrentUser,
  validationSchema({
    params: createTaskParamsSchema,
    body: createTaskBodySchema,
  }),
  taskController.create,
)
teamRoutes.get(
  "/:teamId/tasks",
  verifyUserRole("admin", "member"),
  validationSchema({
    params: getTasksParamsSchema,
    query: getTasksQuerySchema,
  }),
  taskController.index,
)
teamRoutes.put(
  "/:teamId/tasks/:taskId",
  verifyUserRole("admin", "member"),
  validationSchema({
    params: updateTaskParamsSchema,
    body: updateTaskBodySchema,
  }),
  taskController.update,
)
teamRoutes.delete(
  "/:teamId/tasks/:taskId",
  verifyUserRole("admin"),
  validationSchema({
    params: deleteTaskSchema,
  }),
  taskController.remove,
)
teamRoutes.patch(
  "/:teamId/tasks/:taskId/assign",
  verifyUserRole("admin", "member"),
  getCurrentUser,
  validationSchema({
    params: assignTaskParamsSchema,
    body: assignTaskBodySchema,
  }),
  taskController.toggleAssign,
)
teamRoutes.patch(
  "/:teamId/tasks/:taskId/status",
  verifyUserRole("admin", "member"),
  getCurrentUser,
  validationSchema({
    params: updateTaskStatusParamsSchema,
    body: updateTaskStatusBodySchema,
  }),
  taskController.updateStatus,
)
teamRoutes.get(
  "/:teamId/tasks/:taskId/history",
  verifyUserRole("admin", "member"),
  validationSchema({
    params: getHistoryTaskSchema,
  }),
  taskController.history,
)
