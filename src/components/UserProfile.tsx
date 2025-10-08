'use client';

import { useUser } from '@clerk/nextjs';
import { useState } from 'react';
import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { SignOutButton } from '@clerk/nextjs';

interface UserProfileProps {
  className?: string;
}

export default function UserProfile({ className = '' }: UserProfileProps) {
  const { user, isLoaded } = useUser();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (!isLoaded) {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse"></div>
        <div className="w-20 h-4 bg-gray-700 rounded animate-pulse"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-800/50 transition-colors"
      >
        <div className="w-6 h-6 bg-gradient-to-r from-[#0ea5e9] to-[#06b6d4] rounded-full flex items-center justify-center">
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={user.fullName || 'User'}
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <User className="w-3 h-3 text-black" />
          )}
        </div>
        <div className="text-left">
          <p className="text-xs font-medium text-white">
            {user.fullName || user.emailAddresses[0]?.emailAddress}
          </p>
          <p className="text-xs text-gray-400">
            {user.emailAddresses[0]?.emailAddress}
          </p>
        </div>
        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-44 bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-xl z-50">
          <div className="py-1.5">
            <div className="px-3 py-1.5 border-b border-white/10">
              <p className="text-xs font-medium text-white">
                {user.fullName || 'User'}
              </p>
              <p className="text-xs text-gray-400">
                {user.emailAddresses[0]?.emailAddress}
              </p>
            </div>
            
            <div className="py-1">
              <button 
                onClick={() => {
                  // Open Clerk account settings in a new page with custom styling
                  const clerkUrl = '/user-profile';
                  const newWindow = window.open(clerkUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
                  
                  // Apply custom styling after the page loads
                  if (newWindow) {
                    newWindow.addEventListener('load', () => {
                      try {
                        // Apply custom styles to the new window
                        const style = newWindow.document.createElement('style');
                        style.textContent = `
                          body {
                            background-color: white !important;
                            color: black !important;
                          }
                          * {
                            color: black !important;
                          }
                          [data-clerk-component] {
                            background-color: white !important;
                            color: black !important;
                          }
                          .cl-rootBox {
                            background-color: white !important;
                            color: black !important;
                          }
                          .cl-card {
                            background-color: white !important;
                            color: black !important;
                            border: 1px solid #e5e7eb !important;
                          }
                          .cl-headerTitle {
                            color: black !important;
                          }
                          .cl-formFieldLabel {
                            color: black !important;
                          }
                          .cl-formFieldInput {
                            background-color: white !important;
                            color: black !important;
                            border: 1px solid #d1d5db !important;
                          }
                          .cl-button {
                            background-color: #3b82f6 !important;
                            color: white !important;
                          }
                          .cl-button:hover {
                            background-color: #2563eb !important;
                          }
                        `;
                        newWindow.document.head.appendChild(style);
                      } catch (error) {
                        console.log('Could not apply custom styles to Clerk page');
                      }
                    });
                  }
                  
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-800/50 transition-colors flex items-center space-x-2"
              >
                <Settings className="w-3 h-3" />
                <span>Account Settings</span>
              </button>
              
              <SignOutButton>
                <button className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-800/50 transition-colors flex items-center space-x-2">
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
