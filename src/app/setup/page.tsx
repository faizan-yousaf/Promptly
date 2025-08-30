'use client';

import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'loading' | 'success' | 'error';
  message: string;
  details?: string;
}

export default function SetupPage() {
  const [testResults, setTestResults] = useState<TestResult[]>([
    { name: 'Environment Variables', status: 'loading', message: 'Checking environment configuration...' },
    { name: 'AI Services', status: 'loading', message: 'Testing AI model connections...' },
    { name: 'Authentication', status: 'loading', message: 'Verifying Clerk configuration...' },
  ]);

  const runTests = async () => {
    // Test 1: Environment Variables
    try {
      const envResponse = await fetch('/api/ai-status');
      const envData = await envResponse.json();
      
      setTestResults(prev => prev.map(test => 
        test.name === 'Environment Variables' 
          ? {
              name: 'Environment Variables',
              status: envData.status?.availableModels?.length > 0 ? 'success' : 'error',
              message: envData.status?.availableModels?.length > 0 
                ? 'Environment variables configured correctly' 
                : 'Missing required environment variables',
              details: envData.status?.availableModels?.length > 0 
                ? `Found ${envData.status.availableModels.length} AI model(s)` 
                : 'Please check your .env.local file'
            }
          : test
      ));
    } catch (error) {
      setTestResults(prev => prev.map(test => 
        test.name === 'Environment Variables' 
          ? {
              name: 'Environment Variables',
              status: 'error',
              message: 'Failed to check environment variables',
              details: error instanceof Error ? error.message : 'Unknown error'
            }
          : test
      ));
    }

    // Test 2: AI Services
    try {
      const aiResponse = await fetch('/api/ai-status');
      const aiData = await aiResponse.json();
      
      const hasWorkingModels = Object.values(aiData.health || {}).some((model: any) => model.available);
      
      setTestResults(prev => prev.map(test => 
        test.name === 'AI Services' 
          ? {
              name: 'AI Services',
              status: hasWorkingModels ? 'success' : 'error',
              message: hasWorkingModels 
                ? 'AI services are working correctly' 
                : 'AI services are not responding',
              details: hasWorkingModels 
                ? 'At least one AI model is available and responding' 
                : 'Check your API keys and internet connection'
            }
          : test
      ));
    } catch (error) {
      setTestResults(prev => prev.map(test => 
        test.name === 'AI Services' 
          ? {
              name: 'AI Services',
              status: 'error',
              message: 'Failed to test AI services',
              details: error instanceof Error ? error.message : 'Unknown error'
            }
          : test
      ));
    }

    // Test 3: Authentication
    try {
      // Check if Clerk environment variables are set
      const clerkResponse = await fetch('/api/ai-status');
      const clerkData = await clerkResponse.json();
      
      const hasClerkConfig = clerkData.status?.clerk?.configured;
      
      setTestResults(prev => prev.map(test => 
        test.name === 'Authentication' 
          ? {
              name: 'Authentication',
              status: hasClerkConfig ? 'success' : 'error',
              message: hasClerkConfig 
                ? 'Clerk authentication configured' 
                : 'Clerk authentication not configured',
              details: hasClerkConfig 
                ? 'Authentication service is ready' 
                : 'Please configure Clerk environment variables'
            }
          : test
      ));
    } catch (error) {
      setTestResults(prev => prev.map(test => 
        test.name === 'Authentication' 
          ? {
              name: 'Authentication',
              status: 'error',
              message: 'Failed to check authentication',
              details: error instanceof Error ? error.message : 'Unknown error'
            }
          : test
      ));
    }
  };

  useEffect(() => {
    runTests();
  }, []);

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'loading':
        return <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />;
      default:
        return <AlertCircle className="w-6 h-6 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return 'border-green-500 bg-green-500/10';
      case 'error':
        return 'border-red-500 bg-red-500/10';
      case 'loading':
        return 'border-blue-500 bg-blue-500/10';
      default:
        return 'border-yellow-500 bg-yellow-500/10';
    }
  };

  const allTestsPassed = testResults.every(test => test.status === 'success');
  const hasErrors = testResults.some(test => test.status === 'error');

  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation currentPage="setup" />
      
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Setup Verification</h1>
            <p className="text-xl text-white/70">
              This page helps you verify that your Promptly setup is working correctly.
            </p>
          </div>

          {/* Test Results */}
          <div className="space-y-6 mb-8">
            {testResults.map((test, index) => (
              <div
                key={index}
                className={`p-6 rounded-xl border ${getStatusColor(test.status)}`}
              >
                <div className="flex items-start space-x-4">
                  {getStatusIcon(test.status)}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2">{test.name}</h3>
                    <p className="text-white/80 mb-2">{test.message}</p>
                    {test.details && (
                      <p className="text-sm text-white/60">{test.details}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="text-center mb-8">
            {allTestsPassed ? (
              <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-6">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">All Tests Passed! 🎉</h2>
                <p className="text-white/80">
                  Your Promptly setup is working correctly. You can now start using the application.
                </p>
              </div>
            ) : hasErrors ? (
              <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-6">
                <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Setup Issues Found</h2>
                <p className="text-white/80 mb-4">
                  Some tests failed. Please check the details above and fix the issues.
                </p>
                <button
                  onClick={runTests}
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Run Tests Again
                </button>
              </div>
            ) : (
              <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-6">
                <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
                <h2 className="text-2xl font-bold mb-2">Running Tests...</h2>
                <p className="text-white/80">
                  Please wait while we verify your setup.
                </p>
              </div>
            )}
          </div>

          {/* Next Steps */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <h3 className="text-xl font-semibold mb-4">Next Steps</h3>
            <div className="space-y-3">
              <p>1. Visit the <a href="/dashboard" className="text-cyan-400 hover:text-cyan-300">Dashboard</a> to start using Promptly</p>
              <p>2. Create your first chat session</p>
              <p>3. Test the AI models with different prompts</p>
              <p>4. Explore the configuration options</p>
            </div>
          </div>

          {/* Troubleshooting */}
          {hasErrors && (
            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-6 mt-8">
              <h3 className="text-xl font-semibold mb-4">Troubleshooting</h3>
              <div className="space-y-3 text-sm">
                <p>1. Check your <code className="bg-white/10 px-1 rounded">.env.local</code> file</p>
                <p>2. Verify your API keys are correct</p>
                <p>3. Ensure your internet connection is working</p>
                <p>4. Restart your development server: <code className="bg-white/10 px-1 rounded">npm run dev</code></p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
