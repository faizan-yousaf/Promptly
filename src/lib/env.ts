import { config } from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment variables from .env.local
const envPath = path.join(process.cwd(), '.env.local');
config({ path: envPath });

// Environment variables interface
interface EnvVars {
  // AI Services
  GEMINI_API_KEY: string;
  GROQ_API_KEY: string;
  
  // Clerk Authentication
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
  CLERK_SECRET_KEY: string;
  CLERK_WEBHOOK_SECRET: string;
  
  // Application Settings
  ADMIN_EMAIL: string;
  SITE_URL: string;
  NODE_ENV: string;
}

// Load environment variables from file
function loadEnvFromFile() {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const envVars: Record<string, string> = {};
      
      envContent.split('\n').forEach((line: string) => {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
          const [key, ...valueParts] = trimmedLine.split('=');
          if (key && valueParts.length > 0) {
            envVars[key.trim()] = valueParts.join('=').trim();
          }
        }
      });
      
      return envVars;
    }
  } catch (error) {
    console.warn('Could not load .env.local file:', error);
  }
  
  return {};
}

// Get environment variables with fallback
const fileEnv = loadEnvFromFile();

export const env: EnvVars = {
  // AI Services
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || fileEnv.GEMINI_API_KEY || '',
  GROQ_API_KEY: process.env.GROQ_API_KEY || fileEnv.GROQ_API_KEY || '',
  
  // Clerk Authentication
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || fileEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY || fileEnv.CLERK_SECRET_KEY || '',
  CLERK_WEBHOOK_SECRET: process.env.CLERK_WEBHOOK_SECRET || fileEnv.CLERK_WEBHOOK_SECRET || '',
  
  // Application Settings
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || fileEnv.ADMIN_EMAIL || 'admin@example.com',
  SITE_URL: process.env.SITE_URL || fileEnv.SITE_URL || 'http://localhost:3000',
  NODE_ENV: process.env.NODE_ENV || fileEnv.NODE_ENV || 'development',
};

// Validate environment variables
export function validateEnv() {
  const requiredVars = [
    'GEMINI_API_KEY',
    'GROQ_API_KEY',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY'
  ];

  const missingVars = requiredVars.filter(varName => !env[varName as keyof EnvVars]);
  
  if (missingVars.length > 0) {
    console.warn('Missing environment variables:', missingVars);
    return false;
  }
  
  return true;
}

// Debug function
export function debugEnv() {
  console.log('🔍 Environment Variables Debug:');
  console.log('NODE_ENV:', env.NODE_ENV);
  console.log('SITE_URL:', env.SITE_URL);
  console.log('GEMINI_API_KEY:', env.GEMINI_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('GROQ_API_KEY:', env.GROQ_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('CLERK_PUBLISHABLE_KEY:', env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? '✅ Set' : '❌ Missing');
  console.log('CLERK_SECRET_KEY:', env.CLERK_SECRET_KEY ? '✅ Set' : '❌ Missing');
  console.log('CLERK_WEBHOOK_SECRET:', env.CLERK_WEBHOOK_SECRET ? '✅ Set' : '❌ Missing');
  console.log('ADMIN_EMAIL:', env.ADMIN_EMAIL ? '✅ Set' : '❌ Missing');
}
