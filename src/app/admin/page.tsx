'use client';

import { useEffect } from 'react';
import { SignIn, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

const ADMIN_EMAIL = 'admin@example.com'; // Replace with your real admin email or use Clerk user ID

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();

  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn) {
      if (user?.primaryEmailAddress?.emailAddress?.toLowerCase() === ADMIN_EMAIL) {
        router.replace('/admin/dashboard');
      }
    }
  }, [isLoaded, isSignedIn, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-full max-w-md p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white">Admin Login</h1>
          <p className="text-white/60 text-sm">Only authorized admin may sign in</p>
        </div>
        <SignIn
          routing="virtual"
          signUpUrl="/"
          afterSignInUrl="/admin/dashboard"
          appearance={{
            elements: {
              footer: { display: 'none' },
            },
          }}
        />
      </div>
    </div>
  );
}

