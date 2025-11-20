import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Page } from '../App';

interface TestPageProps {
  navigate: (page: Page) => void;
}

interface TestResult {
  name: string;
  status: 'success' | 'error' | 'warning' | 'loading';
  message: string;
}

export function TestPage({ navigate }: TestPageProps) {
  const [tests, setTests] = useState<TestResult[]>([
    { name: 'Backend Connection', status: 'loading', message: 'Testing...' },
    { name: 'Database Connection', status: 'loading', message: 'Testing...' },
  ]);

  useEffect(() => {
    runTests();
  }, []);

  const runTests = async () => {
    // Test 1: Backend Connection
    try {
      const response = await fetch('http://localhost:5000/destinations');
      if (response.ok) {
        updateTest('Backend Connection', 'success', 'Backend server is running');
      } else {
        updateTest('Backend Connection', 'error', `Backend error: ${response.status}`);
      }
    } catch (error) {
      updateTest('Backend Connection', 'error', 'Backend server not running. Start with: npm start');
    }

    // Test 2: Database (implicit test through destinations endpoint)
    try {
      const response = await fetch('http://localhost:5000/destinations');
      if (response.ok) {
        const data = await response.json();
        updateTest('Database Connection', 'success', `Database connected. ${data.length} destinations found.`);
      } else {
        updateTest('Database Connection', 'warning', 'Database connection issue');
      }
    } catch (error) {
      updateTest('Database Connection', 'error', 'Cannot test database - backend not running');
    }
  };

  const updateTest = (name: string, status: TestResult['status'], message: string) => {
    setTests(prev => prev.map(test => 
      test.name === name ? { ...test, status, message } : test
    ));
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'loading':
        return <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'loading':
        return 'border-blue-200 bg-blue-50';
    }
  };

  const allTestsPassed = tests.every(test => test.status === 'success');
  const hasErrors = tests.some(test => test.status === 'error');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('destinations')}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Destinations
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-gray-900">System Test</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Overview */}
        <div className="mb-8">
          {allTestsPassed ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-green-900">All Systems Ready!</h3>
                  <p className="text-green-700">Your travel planner is fully configured and ready to use.</p>
                </div>
              </div>
            </div>
          ) : hasErrors ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <XCircle className="h-6 w-6 text-red-500 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-red-900">Setup Required</h3>
                  <p className="text-red-700">Some components need configuration. See details below.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900">Testing Systems...</h3>
                  <p className="text-blue-700">Checking all components and connections.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Test Results */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Results</h2>
          
          {tests.map((test, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 ${getStatusColor(test.status)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(test.status)}
                  <div>
                    <h3 className="font-semibold text-gray-900">{test.name}</h3>
                    <p className="text-sm text-gray-600">{test.message}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Setup Instructions */}
        {hasErrors && (
          <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Setup Instructions</h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900">1. Start Backend Server</h4>
                <p className="text-sm text-gray-600 mb-2">Open terminal in backend folder and run:</p>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">npm start</code>
              </div>

              <div>
                <h4 className="font-medium text-gray-900">2. Start MongoDB</h4>
                <p className="text-sm text-gray-600 mb-2">Make sure MongoDB is running on your system:</p>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">mongod</code>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={runTests}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Re-run Tests
              </button>
            </div>
          </div>
        )}

        {/* Success Actions */}
        {allTestsPassed && (
          <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ready to Go!</h3>
            <p className="text-gray-600 mb-4">
              Your system is fully configured. You can now import destinations and start using the travel planner.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('destinations')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Go to Destinations
              </button>
              <button
                onClick={() => navigate('photos-gallery')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Photos Gallery
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
