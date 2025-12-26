
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUserData } from '@/actions/userActions';
import InfoUser from "@/components/InfoUser"

export default async function ProfilePage() {
    // 1. Получаем заголовки запроса
    const headersList = await headers();

    // 2. Извлекаем userId, который добавил middleware
    const userId = headersList.get('x-user-id');

    // 3. Если нет userId
    if (!userId) {
        redirect('/login');
    }

    const user = await getCurrentUserData(userId);

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8 px-4">
            <InfoUser user={user} />
        </div>
    )
}