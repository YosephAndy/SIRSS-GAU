import { prisma } from '@/lib/prisma'
import type { CreateUserInput, User } from '@/features/users/types'
import type { Prisma } from '../../../../app/generated/prisma/client'



export type UserWithPassword = User & { password: string }

export const userRepository = {
  async findByEmail(email: string): Promise<UserWithPassword | null> {
    return prisma.user.findUnique({
      where: { email },
      include: { role: true },
    }) as Promise<UserWithPassword | null>
  },

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    }) as Promise<User | null>
  },

async create(data: CreateUserInput): Promise<User> {
    let roleId: number | undefined

    if (data.roleName) {
      const requestedRole = data.roleName.toUpperCase()
      const validRoles = ['ADMIN', 'DRIVER', 'CITIZEN'] as const

      if (!validRoles.includes(requestedRole as typeof validRoles[number])) {
        throw new Error(
          `El rol "${data.roleName}" no es válido. Usa ADMIN, DRIVER o CITIZEN.`
        )
      }

      const role = await prisma.role.upsert({
        where: { name: requestedRole },
        update: {},
        create: { name: requestedRole },
      })

      roleId = role.id
    }

    return prisma.user.create({
      data: {
        name: data.name ?? '',
        email: data.email,
        password: data.password,
        roleId: roleId,
      },
    }) as Promise<User>
},

  async update(
    id: string,
    data: Prisma.UserUpdateInput
  ): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    }) as Promise<User>
  },

  async delete(id: string): Promise<User> {
    return prisma.user.delete({
      where: { id },
    }) as Promise<User>
  },

  async findAll(): Promise<User[]> {
    return prisma.user.findMany() as Promise<User[]>
  },
}
