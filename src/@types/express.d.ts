declare namespace Express {
  export interface Request {
    user?: {
      id: string
      role: UserRole
    }
    getCurrentUser: {
      id: string
      name: string
      email: string
      role: UserRole
    }
  }
}
