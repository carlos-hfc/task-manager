import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import { createTeamSchema } from "@/schemas/create-team-schema"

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
}
