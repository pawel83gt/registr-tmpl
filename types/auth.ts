
export interface JwtPayload {
  userId: string;
  email: string;
  name: string;
  role?: 'user' | 'admin';
  iat?: number;
  exp?: number;
}