export type User = {
  id: string
  name: string | null
  email: string
  role: 'USER' | 'ADMIN'
  createdAt: Date
  updatedAt: Date
}

export type CreateUserInput = {
  name?: string
  email: string
  password: string
}
