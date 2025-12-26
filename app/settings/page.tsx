import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUserData } from '@/actions/userActions';
import SettingsForm from '@/components/SettingsForm';

export default async function SettingsPage() {
  // 1. Получаем заголовки запроса
  const headersList = await headers();
  
  // 2. Извлекаем userId, который добавил middleware
  const userId = headersList.get('x-user-id');
  
  // 3. Если нет userId
  if (!userId) {
    redirect('/login');
  }
  
  // 4. Используем Server Action для получения данных
  const user = await getCurrentUserData(userId);
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        Настройки профиля {user.name}
      </h1>
      
      {/* Передаём данные пользователя в клиентский компонент формы */}
      <SettingsForm user={user} />
    </div>
  );
}