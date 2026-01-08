import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import { createTeamSchema } from "@/schemas/create-team-schema"
import { deleteTeamSchema } from "@/schemas/delete-team-schema"
import {
  updateTeamBodySchema,
  updateTeamParamsSchema,
} from "@/schemas/update-team-schema"
import { AppError } from "@/utils/app-error"

export class TeamController {
  async index(request: Request, response: Response) {
    const teams = await prisma.team.findMany({
      where: {
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    return response.json(teams)
  }

  async create(
    request: Request<object, object, z.infer<typeof createTeamSchema>>,
    response: Response,
  ) {
    const { description, name } = request.body

    const { id: teamId } = await prisma.team.create({
      data: {
        name,
        description,
        teamMembers: {
          create: {
            userId: request.user!.id,
          },
        },
      },
    })

    return response.status(201).json({ teamId })
  }

  async update(
    request: Request<
      z.infer<typeof updateTeamParamsSchema>,
      object,
      z.infer<typeof updateTeamBodySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    const { description, name } = request.body

    await prisma.team.update({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
      data: {
        name,
        description,
      },
    })

    return response.sendStatus(204)
  }

  async remove(
    request: Request<z.infer<typeof deleteTeamSchema>>,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    await prisma.teamMembers.deleteMany({
      where: { teamId },
    })
    await prisma.team.delete({
      where: {
        id: teamId,
      },
    })

    return response.sendStatus(204)
  }
}
