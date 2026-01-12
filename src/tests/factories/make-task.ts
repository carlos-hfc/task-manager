import { fakerPT_BR as faker } from "@faker-js/faker"

import { Prisma, TaskPriority } from "@/generated/prisma/client"

export function makeTask(
  override: Partial<Prisma.TaskUncheckedCreateInput> = {},
) {
  return {
    title: faker.word.noun(),
    description: faker.lorem.sentence(),
    priority: faker.helpers.enumValue(TaskPriority),
    ...override,
  }
}
