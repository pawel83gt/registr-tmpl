"use client";

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { register } from '@/actions/userActions';

const schema = z.object({
    name: z.string().min(3, { message: 'Минимальное количество символов — 3!' }),
    email: z.string().email({ message: 'Некорректный адрес электронной почты!' }),
    password: z.string().min(8, { message: 'Пароль должен быть минимум 8 символов!' }),
    confirmPassword: z.string().min(8, { message: 'Пароль подтверждения должен быть минимум 8 символов!' }),
})
    .superRefine(({ password, confirmPassword }, ctx) => {
        if (password !== confirmPassword) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Пароли не совпадают!',
                path: ['confirmPassword'], // Показать ошибку именно рядом с полями confirmPassword
            });
        }
    });

type RegistrationFormValues = z.infer<typeof schema>;

export default function RegistrationForm() {

    const router = useRouter();

    const {
        register: formRegister,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<RegistrationFormValues>({
        resolver: zodResolver(schema),
    });

    const watchName = watch('name')
    const watchEmail = watch('email')
    const watchPassword = watch('password');
    const watchConfirmPassword = watch('confirmPassword');

    const onSubmit = async (data: RegistrationFormValues) => {
    try {
      const { token } = await register(data.name, data.email, data.password);

      document.cookie = `authToken=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=3600`;

      reset()
      router.push('/')
    } catch (error) {
      console.error(error);
      alert('Ошибка при регистрации.');
    }
  };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg">
            {/* Поле Имя */}
            <div className="flex flex-col space-y-1">
                <label
                    htmlFor="name"
                    className="text-sm font-medium text-gray-700"
                >
                    Имя:
                </label>
                <div className="relative">
                    <input
                        {...formRegister('name')}
                        id="name"
                        type="text"
                        autoComplete="off"
                        placeholder="Ваше имя"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                    />
                    {watchName && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <span className={watchName.length >= 3 ? "text-green-500" : "text-red-500"}>
                                {watchName.length >= 3 ? "✓" : "✗"}
                            </span>
                        </div>
                    )}
                </div>
                {watchName && (
                    <div className="flex justify-between items-center">
                        <span className={`text-xs ${watchName.length >= 3 ? "text-green-600" : "text-red-600"}`}>
                            {watchName.length >= 3 ? "✓ Имя подходит" : `Минимум 3 символа (${watchName.length}/3)`}
                        </span>
                        <span className="text-xs text-gray-500">
                            {watchName.length}/50
                        </span>
                    </div>
                )}
                {errors.name && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Поле Email */}
            <div className="flex flex-col space-y-2">
                <label
                    htmlFor="email"
                    className="text-sm font-medium text-gray-700"
                >
                    Электронная почта:
                </label>
                <input
                    {...formRegister('email')}
                    id="email"
                    type="email"
                    autoComplete="off"
                    placeholder="example@mail.ru"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                />
                {watchEmail && (
                    <div className="text-xs text-gray-500">
                        {watchEmail.includes('@') ? (
                            <span className="text-green-600">✓ Корректный формат email</span>
                        ) : (
                            <span className="text-yellow-600">Введите email с символом @</span>
                        )}
                    </div>
                )}
                {errors.email && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.email.message}
                    </p>
                )}
            </div>

            {/* Поле Пароль */}
            <div className="flex flex-col space-y-2">
                <label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-700"
                >
                    Пароль:
                </label>
                <div className="relative">
                    <input
                        {...formRegister('password')}
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Пароль"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                    />
                    {watchPassword && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <span className={watchPassword.length >= 8 ? "text-green-500" : "text-red-500"}>
                                {watchPassword.length >= 8 ? "✓" : "✗"}
                            </span>
                        </div>
                    )}
                </div>
                <div className="flex justify-between items-center">
                    {watchPassword && (
                        <span className={`text-xs ${watchPassword.length >= 8 ? "text-green-600" : "text-red-600"}`}>
                            {watchPassword.length >= 8 ? "✓ Минимальная длина" : `Минимум 8 символов (${watchPassword.length}/8)`}
                        </span>
                    )}
                    <span className="text-xs text-gray-500">
                        {watchPassword?.length || 0}/32
                    </span>
                </div>
                {errors.password && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.password.message}
                    </p>
                )}
            </div>

            {/* Поле Подтверждение пароля */}
            <div className="flex flex-col space-y-2">
                <label
                    htmlFor="confirmPassword"
                    className="text-sm font-medium text-gray-700"
                >
                    Подтверждение пароля:
                </label>
                <div className="relative">
                    <input
                        {...formRegister('confirmPassword')}
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Подтвердите пароль"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                    />
                    {watchPassword && watchConfirmPassword && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <span className={watchPassword === watchConfirmPassword ? "text-green-500" : "text-red-500"}>
                                {watchPassword === watchConfirmPassword ? "✓" : "✗"}
                            </span>
                        </div>
                    )}
                </div>
                <div className="flex justify-between items-center">
                    {watchPassword && watchConfirmPassword && (
                        <span className={`text-xs ${watchPassword === watchConfirmPassword ? "text-green-600" : "text-red-600"}`}>
                            {watchPassword === watchConfirmPassword ? "✓ Пароли совпадают" : "✗ Пароли не совпадают"}
                        </span>
                    )}
                    <span className="text-xs text-gray-500">
                        {watchConfirmPassword?.length || 0}/32
                    </span>
                </div>
                {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.confirmPassword.message}
                    </p>
                )}
            </div>

            {/* Индикатор сложности пароля (опционально) */}
            {watchPassword && (
                <div className="mt-4">
                    <div className="text-sm font-medium text-gray-700 mb-2">Сложность пароля:</div>
                    <div className="flex space-x-1">
                        {[
                            watchPassword.length >= 8,
                            /[A-Z]/.test(watchPassword),
                            /[0-9]/.test(watchPassword),
                            /[^A-Za-z0-9]/.test(watchPassword)
                        ].map((isMet, index) => (
                            <div
                                key={index}
                                className={`flex-1 h-2 rounded-full ${isMet ? 'bg-green-500' : 'bg-gray-200'}`}
                            />
                        ))}
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2 text-xs text-gray-500">
                        <div className={`text-center ${watchPassword.length >= 8 ? 'text-green-600' : ''}`}>8+ симв.</div>
                        <div className={`text-center ${/[A-Z]/.test(watchPassword) ? 'text-green-600' : ''}`}>Заглавные</div>
                        <div className={`text-center ${/[0-9]/.test(watchPassword) ? 'text-green-600' : ''}`}>Цифры</div>
                        <div className={`text-center ${/[^A-Za-z0-9]/.test(watchPassword) ? 'text-green-600' : ''}`}>Символы</div>
                    </div>
                </div>
            )}

            {/* Кнопка отправки */}
            <div className="pt-4">
                <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 focus:ring-4 focus:ring-blue-200 focus:outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Зарегистрироваться
                </button>

                {/* Дополнительная информация под кнопкой */}
                <div className="mt-4 text-center">
                    <p className="text-xs text-gray-500">
                        Нажимая кнопку, вы соглашаетесь с
                        <a href="#" className="text-blue-500 hover:text-blue-700 ml-1">правилами обработки данных</a>
                    </p>
                </div>
            </div>
        </form>
    );
}