// actions/userActions.ts
'use server';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createToken } from '@/utils/jwt';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { users } from '@/lib/db/schema';

type UserSelect = typeof users.$inferSelect;

// Функция регистрации
export async function register(name: string, email: string, password: string) {
  try {
    // Динамический импорт для серверных модулей
    const { db } = await import('@/lib/db');
    const { users } = await import('@/lib/db/schema');

    // Проверка входных данных
    if (!name || !email || !password) {
      throw new Error('Все поля обязательны для заполнения');
    }

    // Проверка существования пользователя
    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, email),
    });

    if (existingUser) {
      throw new Error('Пользователь с таким email уже существует');
    }

    // Хэшируем пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаем нового пользователя
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashedPassword,
        createdAt: new Date(),
      })
      .returning();

    if (!newUser?.id) {
      throw new Error('Ошибка при создании пользователя');
    }

    // Генерируем JWT токен

    const token = createToken({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name
    });

    // Сохраняем токен в куки
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 часа
      path: '/',
    });

    return {
      token,
      success: true,
      message: 'Регистрация прошла успешно!',
      userId: newUser.id
    };
  } catch (error: any) {
    console.error('Registration error:', error);
    throw new Error(error.message || 'Ошибка при регистрации');
  }
}

// Функция выхода
export async function logout() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('authToken');

    // Возвращаем true для успешного выполнения
    return { success: true };
  } catch (error: any) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
}

//Функция входа
export async function login(email: string, password: string) {
  try {
    const { db } = await import('@/lib/db');

    // Ищем пользователя
    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, email),
    });

    if (!user) {
      throw new Error('Пользователь не найден');
    }
    // Проверяем, что passwordHash не null
    if (!user.passwordHash) {
      throw new Error('Ошибка данных пользователя');
    }

    // Сравниваем пароль
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new Error('Неверный пароль');
    }

    // Пароль верный - создаем JWT 

    const token = createToken({
      id: user.id,
      email: user.email,
      name: user.name
    });

    // Устанавливаем cookie
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };
  } catch (error) {
    throw error;
  }
}

// Дополнительно: функция проверки аутентификации
export async function checkAuth() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;

    if (!token) {
      return { isAuthenticated: false, user: null };
    }

    // Валидация токена (опционально)
    try {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        throw new Error('JWT secret не настроен');
      }

      const decoded = jwt.verify(token, secret) as { userId: string; email: string; name: string; };

      return {
        isAuthenticated: true,
        user: {
          id: decoded.userId,
          email: decoded.email,
          name: decoded.name
        }
      };
    } catch (jwtError) {
      // Если токен невалидный, удаляем его
      cookieStore.delete('authToken');
      return { isAuthenticated: false, user: null };
    }
  } catch (error) {
    console.error('Check auth error:', error);
    return { isAuthenticated: false, user: null };
  }
}

// Дополнительно: функция получения текущего пользователя
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;

    if (!token) {
      return null;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT secret не настроен');
    }

    const decoded = jwt.verify(token, secret) as { userId: string; email: string };

    // Получаем данные пользователя из БД
    const { db } = await import('@/lib/db');
    const { users } = await import('@/lib/db/schema');

    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, decoded.userId),
      columns: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        // Не возвращаем passwordHash
      }
    });

    return user;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
}

export async function getCurrentUserData(userId: string) {
  try {
    const { db } = await import('@/lib/db');
    const { users } = await import('@/lib/db/schema')

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        // Не возвращаем passwordHash!
      }
    });

    if (!user) {
      throw new Error('Пользователь не найден');
    }

    return user;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw new Error('Ошибка загрузки данных пользователя');
  }
}

// Опционально: функция для обновления данных
export async function updateUserProfile(
  userId: string,
  data: { name: string }
): Promise<{ id: string; name: string; email: string }> { // ← Явно указываем тип возвращаемого значения
  try {
    const { db } = await import('@/lib/db');
    //const { users } = await import('@/lib/db/schema')

    const [updatedUser] = await db
      .update(users)
      .set({ name: data.name })
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      throw new Error('Пользователь не найден');
    }

    // 2. СОЗДАЁМ НОВЫЙ ТОКЕН с обновлёнными данными
    const newToken = createToken({
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name, // ← уже новое имя!
    });

    // 3. ОБНОВЛЯЕМ КУКУ с новым токеном
    const cookieStore = await cookies();
    cookieStore.set('authToken', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 часа
      path: '/',
    });

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
    };

  } catch (error) {
    console.error('Error updating user:', error);
    throw new Error('Ошибка обновления профиля');
  }
}