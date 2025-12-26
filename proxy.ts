import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/utils/jwt';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('authToken')?.value;  

    // 1. Проверяем, если пользователь на /login и у него есть валидный токен
  if (pathname.startsWith('/login') && token) {
    try {
      // Проверяем валидность токена
      verifyToken(token);
      
      // Если токен валиден - редиректим на главную
      return NextResponse.redirect(new URL('/', request.url));
    } catch (error) {
      // Токен невалиден - оставляем на странице логина
      console.log('Token invalid, staying on login page');
    }
  }

    // Публичные пути
    if (
        pathname === '/' ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/register')
    ) {
        return NextResponse.next();
    }

    if (!token) {
        // Редирект на логин с сохранением целевого URL
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    try {
        const decoded = verifyToken(token);
        // decoded = { userId: '...', email: '...', name: '...' }

        // Создаём копию заголовков запроса
        const requestHeaders = new Headers(request.headers);

        // Добавляем данные пользователя в заголовки
        requestHeaders.set('x-user-id', decoded.userId);
        requestHeaders.set('x-user-email', decoded.email);

        // Пропускаем запрос с обновлёнными заголовками
        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });

    } catch (error) {
        // Если токен невалиден (просрочен, подделан)
        console.error('Invalid token in middleware:', error);

        // Очищаем невалидную куку и редиректим
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('authToken');
        return response;
    }
}

export const config = {
    matcher: [
        // Защищаем только нужные пути
        '/login',
        '/profile/:path*',
        '/dashboard/:path*',
        '/settings/:path*',
    ],
};