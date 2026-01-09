import { fakerPT_BR as faker } from "@faker-js/faker"

import { Prisma } from "@/generated/prisma/client"

export function makeTeam(override: Partial<Prisma.TeamCreateInput> = {}) {
  return {
    name: faker.word.noun(),
    description: faker.lorem.sentence(),
    ...override,
  }
}
