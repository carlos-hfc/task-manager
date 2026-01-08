import z from "zod"

export const addTeamMemberParamsSchema = z.strictObject({
  teamId: z.uuid(),
})

export const addTeamMemberBodySchema = z.strictObject({
  email: z.email(),
})
