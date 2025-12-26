'use client';

import { useState } from 'react';
import { updateUserProfile } from '@/actions/userActions';

interface SettingsFormProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export default function SettingsForm({ user }: SettingsFormProps) {
  const [name, setName] = useState(user.name);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);
    
    try {
      const updatedUser = await updateUserProfile(user.id, { name });
      
      setMessage({
        type: 'success',
        text: 'Профиль успешно обновлён!'
      });
      
      // Обновляем имя в состоянии
      setName(updatedUser.name);
      
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || 'Ошибка обновления'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {message && (
        <div className={`p-3 mb-4 rounded ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Имя</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded focus:border-blue-500 focus:outline-none"
            required
            minLength={2}
          />
        </div>
        
        <div>
          <label className="block mb-1 font-medium">Email</label>
          <input 
            type="email" 
            value={user.email}
            className="w-full p-2 border rounded bg-gray-50"
            readOnly
            disabled
          />
          <p className="text-sm text-gray-500 mt-1">
            Email нельзя изменить
          </p>
        </div>
        
        <div className="flex gap-3">
          <button 
            type="submit"
            disabled={isLoading || name === user.name}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
          
          <button 
            type="button"
            onClick={() => setName(user.name)}
            disabled={name === user.name}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Отменить
          </button>
        </div>
      </form>
      
      <div className="mt-8 pt-6 border-t">
        <h2 className="text-lg font-semibold mb-3">Техническая информация</h2>
        <p className="text-sm text-gray-600">
          Ваш ID: <code className="bg-gray-100 px-2 py-1 rounded font-mono text-xs">{user.id}</code>
        </p>
      </div>
    </div>
  );
}