'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PricingPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the subscriptions page
    router.push('/subscriptions');
  }, [router]);

  return (
    <div className="min-h-screen bg-background-light p-6 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to subscriptions...</p>
      </div>
    </div>
  );
} 