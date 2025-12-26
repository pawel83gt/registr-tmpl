import jwt from 'jsonwebtoken';
import { JwtPayload } from '@/types/auth';

export function createToken(user: {
  id: string;
  email: string;
  name: string;
}): string {
    
  const secret = process.env.JWT_SECRET;
  
  if (!secret) {
    throw new Error('JWT_SECRET не настроен в переменных окружения');
  }
  
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
  };
  
  return jwt.sign(payload, secret, {
    expiresIn: '24h',
  });
}

export function verifyToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET;
  
  if (!secret) {
    throw new Error('JWT_SECRET не настроен в переменных окружения');
  }
  
  try {
    return jwt.verify(token, secret) as JwtPayload;
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Токен истек');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Неверный токен');
    }
    throw error;
  }
}