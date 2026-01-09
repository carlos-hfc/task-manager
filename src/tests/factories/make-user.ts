import { fakerPT_BR as faker } from "@faker-js/faker"

import { Prisma, UserRole } from "@/generated/prisma/client"

export function makeUser(override: Partial<Prisma.UserCreateInput> = {}) {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: faker.internet.password(),
    role: faker.helpers.enumValue(UserRole),
    ...override,
  }
}
