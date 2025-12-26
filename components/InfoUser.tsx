'use client'

interface InfoUserProps {
    user: {
        id: string;
        name: string;
        email: string;
        createdAt?: Date | null;
    };
}

export default function InfoUser({ user }: InfoUserProps) {

    // Форматирование ID для лучшей читаемости
    const formatUserId = (id: string) => {
        if (id.length <= 12) return id;
        return `${id.substring(0, 6)}...${id.substring(id.length - 6)}`;
    };

    // Форматирование даты
    const formatDate = (date?: Date) => {
        if (!date) return 'Не указано';
        return new Date(date).toLocaleDateString('ru-RU');
    };

    return (
        <div className="max-w-lg mx-auto">
            {/* Заголовок */}
            <div className="mb-8 text-center">
                <h1 className="text-2xl font-bold text-gray-800">Ваши данные</h1>
                <p className="text-gray-600 mt-1">Основная информация о вашем аккаунте</p>
            </div>

            {/* Карточка с данными */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                {/* Строка с данными */}
                <div className="space-y-4">
                    {/* Имя */}
                    <div className="pb-4 border-b border-gray-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Имя</p>
                                <p className="text-lg font-semibold text-gray-800">{user.name}</p>
                            </div>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="pb-4 border-b border-gray-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                                <p className="text-lg font-semibold text-gray-800">{user.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* ID пользователя */}
                    <div className="pb-4 border-b border-gray-100">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">ID пользователя</p>
                            <div className="flex items-center justify-between">
                                <code className="text-sm font-mono bg-gray-100 text-gray-700 px-3 py-1.5 rounded">
                                    {formatUserId(user.id)}
                                </code>
                                <button
                                    onClick={() => navigator.clipboard.writeText(user.id)}
                                    className="text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-900 text-white rounded transition-colors"
                                >
                                    Копировать
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Дата регистрации (если есть) */}
                    {user.createdAt && (
                        <div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 mb-1">Дата регистрации</p>
                                <p className="text-lg font-semibold text-gray-800">
                                    {formatDate(user.createdAt)}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Статус аккаунта */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800">
                        <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                        <span className="text-sm font-medium">Аккаунт активен</span>
                    </div>
                </div>
            </div>
        </div>
    )
}