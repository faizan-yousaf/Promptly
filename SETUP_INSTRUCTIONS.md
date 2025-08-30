# 🚀 Promptly Setup Instructions

This guide will help you set up Promptly with all features working properly.

## 📋 Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- API keys for AI services (at least one required)
- Clerk account for authentication

## 🛠️ Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Run the automated setup script:
```bash
npm run setup-env
```

This will guide you through setting up all required environment variables.

### 3. Manual Environment Setup (Alternative)
If you prefer to set up manually, create a `.env.local` file in the root directory:

```env
# AI Services (at least one required)
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here

# Clerk Authentication (required)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here

# Application Settings
SITE_URL=http://localhost:3000
NODE_ENV=development
```

## 🔑 Getting API Keys

### AI Services
1. **Google Gemini**: https://makersuite.google.com/app/apikey
   - Create a Google Cloud project
   - Enable Gemini API and get your key

2. **Groq**: https://console.groq.com/
   - Sign up and get your API key
   - Fast inference speeds

### Clerk Authentication
1. Go to https://clerk.com/
2. Create a new application
3. Get your Publishable Key and Secret Key
4. Configure your sign-in methods

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

Visit http://localhost:3000

### Production Build
```bash
npm run build
npm start
```

## 🧪 Testing Features

### 1. Authentication
- Visit `/dashboard` - should redirect to sign-in
- Sign in with your account
- Should access dashboard successfully

### 2. New Chat
- Click "New Chat" button
- Should create a new session
- Should appear in sidebar

### 3. Configuration Panel
- Test all dropdown menus (Role, Format, Length, Tone, Language)
- Selections should persist and affect AI responses

### 4. AI Responses
- Send a message with different configurations
- Responses should reflect your selected options

### 5. Chat History
- Send messages in a chat
- Refresh the page
- Chat history should persist (stored locally)

## 🔧 Troubleshooting

### Common Issues

#### 1. "Authentication required" errors
- Check your Clerk configuration
- Ensure environment variables are set correctly
- Restart the development server

#### 2. "No AI models configured" errors
- Add at least one AI API key
- Check that the key is valid
- Restart the development server

#### 3. Dropdown menus not working
- Clear browser cache
- Check for JavaScript errors in console
- Ensure you're using a modern browser

#### 4. Chat history not saving
- Check browser console for errors
- Ensure localStorage is enabled
- Try clearing browser data and testing again

#### 5. API rate limiting
- Check your API key limits
- Wait before making more requests
- Consider upgrading your API plan

### Debug Commands

Test your configuration:
```bash
# Test environment variables
curl http://localhost:3000/api/debug-env

# Test AI services
curl http://localhost:3000/api/ai-status
```

### Environment Validation
The application will log configuration status on startup:
- ✅ Working services
- ⚠️ Missing optional services
- ❌ Missing required services

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── dashboard/         # Main dashboard
│   └── ...
├── components/            # React components
├── lib/                   # Utility libraries
│   ├── ai.ts             # AI service integration
│   ├── hooks/            # Custom hooks
│   └── env.ts            # Environment validation
└── middleware.ts         # Authentication middleware
```

## 🎯 Features Status

- ✅ Authentication (Clerk)
- ✅ AI Integration (Gemini/Groq)
- ✅ Chat Interface
- ✅ Configuration Panel
- ✅ Dropdown Menus
- ✅ Voice Input
- ✅ Chat History (local storage)
- ✅ Export/Share Chats
- ✅ Responsive Design

## 🆘 Getting Help

1. Check the browser console for error messages
2. Verify your environment variables
3. Test individual API endpoints
4. Check the documentation in `/docs`
5. Review the troubleshooting section above

## 🚀 Deployment

For production deployment:
1. Set up environment variables on your hosting platform
2. Configure Clerk for your domain
3. Build and deploy: `npm run build && npm start`

---

**Need help?** Check the troubleshooting section or create an issue in the repository.
