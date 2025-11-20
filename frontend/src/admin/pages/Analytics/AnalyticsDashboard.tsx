import { useState, useEffect } from 'react';
import { 
  Users, DollarSign, Calendar, MapPin, 
  Download, RefreshCw, BarChart3
} from 'lucide-react';

interface AnalyticsData {
  revenue: {
    daily: { date: string; amount: number }[];
    monthly: { month: string; amount: number }[];
    total: number;
    growth: number;
  };
  bookings: {
    daily: { date: string; count: number }[];
    statusBreakdown: { status: string; count: number; percentage: number }[];
    total: number;
    growth: number;
  };
  users: {
    daily: { date: string; count: number }[];
    roleBreakdown: { role: string; count: number; percentage: number }[];
    total: number;
    growth: number;
  };
  destinations: {
    popular: { name: string; bookings: number; revenue: number }[];
    growth: { destination: string; growth: number }[];
  };
}

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [activeChart, setActiveChart] = useState('revenue');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/analytics?range=${timeRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const analyticsData = await response.json();
        setData(analyticsData);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      // Mock data for demo
      setData({
        revenue: {
          daily: Array.from({length: 30}, (_, i) => ({
            date: new Date(Date.now() - (29-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            amount: Math.floor(Math.random() * 50000) + 10000
          })),
          monthly: Array.from({length: 12}, (_, i) => ({
            month: new Date(2024, i).toLocaleDateString('en-US', {month: 'short'}),
            amount: Math.floor(Math.random() * 500000) + 100000
          })),
          total: 2500000,
          growth: 15.2
        },
        bookings: {
          daily: Array.from({length: 30}, (_, i) => ({
            date: new Date(Date.now() - (29-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            count: Math.floor(Math.random() * 50) + 5
          })),
          statusBreakdown: [
            { status: 'Approved', count: 850, percentage: 65 },
            { status: 'Pending', count: 280, percentage: 21 },
            { status: 'Rejected', count: 120, percentage: 9 },
            { status: 'Cancelled', count: 65, percentage: 5 }
          ],
          total: 1315,
          growth: 8.7
        },
        users: {
          daily: Array.from({length: 30}, (_, i) => ({
            date: new Date(Date.now() - (29-i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            count: Math.floor(Math.random() * 20) + 2
          })),
          roleBreakdown: [
            { role: 'Users', count: 2450, percentage: 92 },
            { role: 'Admins', count: 15, percentage: 0.6 },
            { role: 'Moderators', count: 185, percentage: 7.4 }
          ],
          total: 2650,
          growth: 12.4
        },
        destinations: {
          popular: [
            { name: 'Bali, Indonesia', bookings: 245, revenue: 4250000 },
            { name: 'Paris, France', bookings: 198, revenue: 3850000 },
            { name: 'Tokyo, Japan', bookings: 187, revenue: 3650000 },
            { name: 'Dubai, UAE', bookings: 156, revenue: 2950000 },
            { name: 'New York, USA', bookings: 134, revenue: 2650000 }
          ],
          growth: [
            { destination: 'Bali', growth: 23.5 },
            { destination: 'Tokyo', growth: 18.2 },
            { destination: 'Dubai', growth: 15.8 }
          ]
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  const SimpleLineChart = ({ data, dataKey, color = '#3B82F6' }: any) => (
    <div className="h-64 flex items-end space-x-1 p-4">
      {data.slice(-20).map((item: any, index: number) => (
        <div
          key={index}
          className="flex-1 bg-blue-100 rounded-t"
          style={{ 
            height: `${(item[dataKey] / Math.max(...data.map((d: any) => d[dataKey]))) * 100}%`,
            backgroundColor: color + '40',
            borderTop: `3px solid ${color}`
          }}
          title={`${item.date || item.month}: ${item[dataKey]}`}
        />
      ))}
    </div>
  );

  const SimpleBarChart = ({ data, color = '#10B981' }: any) => (
    <div className="space-y-3 p-4">
      {data.map((item: any, index: number) => (
        <div key={index} className="flex items-center">
          <div className="w-24 text-sm text-gray-600 truncate">{item.status || item.role}</div>
          <div className="flex-1 mx-3">
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full"
                style={{ 
                  width: `${item.percentage}%`,
                  backgroundColor: color
                }}
              />
            </div>
          </div>
          <div className="w-16 text-sm text-gray-900 text-right">
            {item.count} ({item.percentage}%)
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Comprehensive insights into your travel platform</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(data?.revenue.total || 0)}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{data?.bookings.total || 0}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{data?.users.total || 0}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <Users className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Booking Value</p>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(Math.floor((data?.revenue.total || 0) / (data?.bookings.total || 1)))}
              </p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100">
              <BarChart3 className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Chart Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex space-x-1">
          {[
            { id: 'revenue', label: 'Revenue Trends', icon: DollarSign },
            { id: 'bookings', label: 'Booking Analytics', icon: Calendar },
            { id: 'users', label: 'User Growth', icon: Users },
            { id: 'destinations', label: 'Popular Destinations', icon: MapPin }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveChart(tab.id)}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeChart === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {activeChart === 'revenue' && 'Revenue Trends'}
              {activeChart === 'bookings' && 'Daily Bookings'}
              {activeChart === 'users' && 'User Registration'}
              {activeChart === 'destinations' && 'Revenue by Destination'}
            </h3>
          </div>
          
          {activeChart === 'revenue' && data?.revenue.daily && (
            <SimpleLineChart data={data.revenue.daily} dataKey="amount" color="#8B5CF6" />
          )}
          
          {activeChart === 'bookings' && data?.bookings.daily && (
            <SimpleLineChart data={data.bookings.daily} dataKey="count" color="#3B82F6" />
          )}
          
          {activeChart === 'users' && data?.users.daily && (
            <SimpleLineChart data={data.users.daily} dataKey="count" color="#10B981" />
          )}
          
          {activeChart === 'destinations' && (
            <div className="p-6">
              <div className="space-y-4">
                {data?.destinations.popular.map((dest, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm mr-3">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{dest.name}</p>
                        <p className="text-sm text-gray-600">{dest.bookings} bookings</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(dest.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Side Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {activeChart === 'bookings' ? 'Booking Status' : 'User Roles'}
            </h3>
          </div>
          
          {activeChart === 'bookings' && data?.bookings.statusBreakdown && (
            <SimpleBarChart data={data.bookings.statusBreakdown} color="#F59E0B" />
          )}
          
          {(activeChart === 'users' || activeChart === 'revenue' || activeChart === 'destinations') && data?.users.roleBreakdown && (
            <SimpleBarChart data={data.users.roleBreakdown} color="#8B5CF6" />
          )}
        </div>
      </div>

      {/* Popular Destinations Table */}
      {activeChart === 'destinations' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Destination Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Destination</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bookings</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg. Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data?.destinations.popular.map((dest, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="font-medium text-gray-900">{dest.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{dest.bookings}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{formatCurrency(dest.revenue)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {formatCurrency(Math.floor(dest.revenue / dest.bookings))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
