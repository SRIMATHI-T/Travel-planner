import { useState, useEffect } from 'react';
import { 
  Settings, Save, RefreshCw, Shield, Mail, CreditCard, 
  Globe, Bell, Database, Key, AlertCircle, CheckCircle,
  Eye, EyeOff, Copy, ExternalLink
} from 'lucide-react';

interface SystemConfig {
  general: {
    siteName: string;
    siteDescription: string;
    contactEmail: string;
    supportPhone: string;
    timezone: string;
    currency: string;
    language: string;
  };
  payments: {
    razorpayKeyId: string;
    razorpayKeySecret: string;
    enableRazorpay: boolean;
    enableUPI: boolean;
    enableCards: boolean;
    enableNetbanking: boolean;
    enableWallets: boolean;
  };
  email: {
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPassword: string;
    enableSSL: boolean;
    fromEmail: string;
    fromName: string;
  };
  notifications: {
    enableEmailNotifications: boolean;
    enableSMSNotifications: boolean;
    enablePushNotifications: boolean;
    adminEmail: string;
    bookingNotifications: boolean;
    userRegistrationNotifications: boolean;
    paymentNotifications: boolean;
  };
  security: {
    enableTwoFactor: boolean;
    sessionTimeout: number;
    maxLoginAttempts: number;
    passwordMinLength: number;
    requireSpecialChars: boolean;
    enableCaptcha: boolean;
  };
}

export function SystemSettings() {
  const [config, setConfig] = useState<SystemConfig>({
    general: {
      siteName: 'Travel Planner',
      siteDescription: 'Your ultimate travel booking platform',
      contactEmail: 'contact@travelplanner.com',
      supportPhone: '+91-9876543210',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      language: 'en'
    },
    payments: {
      razorpayKeyId: 'rzp_test_RMeFlGV1yu7zWK',
      razorpayKeySecret: 'SdvcYTFihh1qM3DV6lzcW676',
      enableRazorpay: true,
      enableUPI: true,
      enableCards: true,
      enableNetbanking: true,
      enableWallets: true
    },
    email: {
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUser: '',
      smtpPassword: '',
      enableSSL: true,
      fromEmail: 'noreply@travelplanner.com',
      fromName: 'Travel Planner'
    },
    notifications: {
      enableEmailNotifications: true,
      enableSMSNotifications: false,
      enablePushNotifications: true,
      adminEmail: 'admin@travelplanner.com',
      bookingNotifications: true,
      userRegistrationNotifications: true,
      paymentNotifications: true
    },
    security: {
      enableTwoFactor: false,
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      passwordMinLength: 8,
      requireSpecialChars: true,
      enableCaptcha: false
    }
  });

  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSecrets, setShowSecrets] = useState({
    razorpaySecret: false,
    smtpPassword: false
  });

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:5000/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(config)
      });
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async (type: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/test-${type}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(config[type as keyof SystemConfig])
      });
      
      if (response.ok) {
        alert(`${type} connection test successful!`);
      } else {
        alert(`${type} connection test failed!`);
      }
    } catch (error) {
      alert(`${type} connection test failed!`);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">Configure your travel platform settings</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          {saved && (
            <div className="flex items-center text-green-600">
              <CheckCircle className="h-4 w-4 mr-2" />
              Settings saved successfully!
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-64">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">General Settings</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
                    <input
                      type="text"
                      value={config.general.siteName}
                      onChange={(e) => setConfig({
                        ...config,
                        general: { ...config.general, siteName: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                    <input
                      type="email"
                      value={config.general.contactEmail}
                      onChange={(e) => setConfig({
                        ...config,
                        general: { ...config.general, contactEmail: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Support Phone</label>
                    <input
                      type="tel"
                      value={config.general.supportPhone}
                      onChange={(e) => setConfig({
                        ...config,
                        general: { ...config.general, supportPhone: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Default Currency</label>
                    <select
                      value={config.general.currency}
                      onChange={(e) => setConfig({
                        ...config,
                        general: { ...config.general, currency: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="INR">Indian Rupee (₹)</option>
                      <option value="USD">US Dollar ($)</option>
                      <option value="EUR">Euro (€)</option>
                      <option value="GBP">British Pound (£)</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Site Description</label>
                  <textarea
                    value={config.general.siteDescription}
                    onChange={(e) => setConfig({
                      ...config,
                      general: { ...config.general, siteDescription: e.target.value }
                    })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Payment Settings */}
            {activeTab === 'payments' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Payment Settings</h2>
                  <button
                    onClick={() => testConnection('payments')}
                    className="flex items-center px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Test Connection
                  </button>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-blue-800 text-sm">
                      Using live Razorpay credentials. Ensure these are correct for production.
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Razorpay Key ID</label>
                    <div className="flex">
                      <input
                        type="text"
                        value={config.payments.razorpayKeyId}
                        onChange={(e) => setConfig({
                          ...config,
                          payments: { ...config.payments, razorpayKeyId: e.target.value }
                        })}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => copyToClipboard(config.payments.razorpayKeyId)}
                        className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Razorpay Key Secret</label>
                    <div className="flex">
                      <input
                        type={showSecrets.razorpaySecret ? "text" : "password"}
                        value={config.payments.razorpayKeySecret}
                        onChange={(e) => setConfig({
                          ...config,
                          payments: { ...config.payments, razorpayKeySecret: e.target.value }
                        })}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => setShowSecrets({
                          ...showSecrets,
                          razorpaySecret: !showSecrets.razorpaySecret
                        })}
                        className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300"
                      >
                        {showSecrets.razorpaySecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => copyToClipboard(config.payments.razorpayKeySecret)}
                        className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Methods</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'enableRazorpay', label: 'Enable Razorpay' },
                      { key: 'enableUPI', label: 'Enable UPI Payments' },
                      { key: 'enableCards', label: 'Enable Credit/Debit Cards' },
                      { key: 'enableNetbanking', label: 'Enable Net Banking' },
                      { key: 'enableWallets', label: 'Enable Digital Wallets' }
                    ].map((method) => (
                      <label key={method.key} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={config.payments[method.key as keyof typeof config.payments] as boolean}
                          onChange={(e) => setConfig({
                            ...config,
                            payments: { 
                              ...config.payments, 
                              [method.key]: e.target.checked 
                            }
                          })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Security Settings</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
                    <input
                      type="number"
                      value={config.security.sessionTimeout}
                      onChange={(e) => setConfig({
                        ...config,
                        security: { ...config.security, sessionTimeout: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Login Attempts</label>
                    <input
                      type="number"
                      value={config.security.maxLoginAttempts}
                      onChange={(e) => setConfig({
                        ...config,
                        security: { ...config.security, maxLoginAttempts: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Password Length</label>
                    <input
                      type="number"
                      value={config.security.passwordMinLength}
                      onChange={(e) => setConfig({
                        ...config,
                        security: { ...config.security, passwordMinLength: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  {[
                    { key: 'enableTwoFactor', label: 'Enable Two-Factor Authentication' },
                    { key: 'requireSpecialChars', label: 'Require Special Characters in Passwords' },
                    { key: 'enableCaptcha', label: 'Enable CAPTCHA on Login' }
                  ].map((setting) => (
                    <label key={setting.key} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={config.security[setting.key as keyof typeof config.security] as boolean}
                        onChange={(e) => setConfig({
                          ...config,
                          security: { 
                            ...config.security, 
                            [setting.key]: e.target.checked 
                          }
                        })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{setting.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
                  <input
                    type="email"
                    value={config.notifications.adminEmail}
                    onChange={(e) => setConfig({
                      ...config,
                      notifications: { ...config.notifications, adminEmail: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Notification Types</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'enableEmailNotifications', label: 'Enable Email Notifications' },
                      { key: 'enableSMSNotifications', label: 'Enable SMS Notifications' },
                      { key: 'enablePushNotifications', label: 'Enable Push Notifications' },
                      { key: 'bookingNotifications', label: 'Booking Notifications' },
                      { key: 'userRegistrationNotifications', label: 'User Registration Notifications' },
                      { key: 'paymentNotifications', label: 'Payment Notifications' }
                    ].map((notification) => (
                      <label key={notification.key} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={config.notifications[notification.key as keyof typeof config.notifications] as boolean}
                          onChange={(e) => setConfig({
                            ...config,
                            notifications: { 
                              ...config.notifications, 
                              [notification.key]: e.target.checked 
                            }
                          })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{notification.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
