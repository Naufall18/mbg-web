'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Cek apakah user sudah login, jika tidak redirect ke login
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  }, [router]);

  return null;
}
