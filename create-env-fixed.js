const fs = require('fs');
const path = require('path');

const envContent = `# CLERK AUTHENTICATION
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_cHJpbWFyeS10b21jYXQtMjguY2xlcmsuYWNjb3VudHMuZGV2JA
CLERK_SECRET_KEY=sk_test_VF4sgfauCECdAmh2v2ailrgjsBJ41Sw5Nv9ERsfNqE

# Google Gemini API Key
GEMINI_API_KEY=AIzaSyAtSZneOm1J4XCFzj3PL5_FgYGj1FJQE7A

# Groq API Key
GROQ_API_KEY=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

# APPLICATION SETTINGS
SITE_URL=http://localhost:3000
NODE_ENV=development`;

const envPath = path.join(__dirname, '.env.local');

try {
  fs.writeFileSync(envPath, envContent, 'utf8');
  console.log('✅ .env.local file created successfully with fixed formatting!');
  console.log('📍 Location:', envPath);
  console.log('📝 Content length:', envContent.length, 'characters');
  console.log('🔄 Please restart your development server: npm run dev');
} catch (error) {
  console.error('❌ Error creating .env.local file:', error.message);
}
