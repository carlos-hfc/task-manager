import z from "zod"

export const deleteTeamSchema = z.strictObject({
  teamId: z.uuid(),
})
