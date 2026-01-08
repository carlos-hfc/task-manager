import z from "zod"

export const createTeamSchema = z.strictObject({
  name: z.string().trim().nonempty(),
  description: z.string().optional(),
})
