// app/components/AuthButtons.tsx
'use client';

import { logout } from '../actions/userActions';
import { useRouter } from 'next/navigation';

interface AuthButtonsProps {
  isAuthenticated: boolean;
}

export default function AuthButtons({ isAuthenticated }: AuthButtonsProps) {
  const router = useRouter();

  return (
    <div>
      {isAuthenticated ? (
        <button 
          onClick={logout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Выйти
        </button>
      ) : (
        <a 
          href="/login"
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Войти
        </a>
      )}
    </div>
  );
}