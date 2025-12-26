'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/actions/userActions';
import Link from 'next/link';
import { Bolt } from 'lucide-react';

interface UserData {
    id: string;
    email: string;
    name: string;
}

interface NavbarProps {
    user: UserData | null;
    isAuthenticated: boolean
}

export default function Navbar({ user, isAuthenticated }: NavbarProps) {

    console.log('загружен - ', user?.name)
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogout = async () => {
        setIsLoading(true);
        try {
            const result = await logout();

            if (result.success) {
                router.push('/');
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <nav className="p-4 bg-gray-100">

            {isAuthenticated &&
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="font-bold text-lg">МойСайт</Link>

                        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
                            Дашборд
                        </Link>
                        <Link href="/profile" className="text-blue-600 hover:text-blue-800">
                            Профиль
                        </Link>

                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-green-600 text-sm">✓ Авторизован - {user?.name}</span>
                        <div className="relative group">
                            <Link href="/settings">
                                <Bolt color='#0011ff' />
                            </Link>
                            {/* Tooltip */}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-3 px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap z-50">
                                Настройки профиля
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            disabled={isLoading}
                            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                        >
                            Выйти
                        </button>
                    </div>
                </div>
            }
            {!isAuthenticated && <div className="flex justify-start items-center gap-2">
                <Link href="/login" className="text-blue-600 hover:text-blue-800">
                    Вход
                </Link>
                <Link href="/registr" className="text-blue-600 hover:text-blue-800">
                    Регистрация
                </Link>
            </div>}

        </nav>
    );
}