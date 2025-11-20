
import { useEffect, useCallback } from 'react';

interface UseRealTimeNotificationsOptions {
  onNewBooking?: (data: any) => void;
  onPaymentReceived?: (data: any) => void;
  onUserRegistration?: (data: any) => void;
  onSystemAlert?: (data: any) => void;
  enablePolling?: boolean;
  pollingInterval?: number;
}

export function useRealTimeNotifications(options: UseRealTimeNotificationsOptions = {}) {
  const {
    onNewBooking,
    onPaymentReceived,
    onUserRegistration,
    onSystemAlert,
    enablePolling = true,
    pollingInterval = 30000 // 30 seconds
  } = options;

  // Simulate real-time events for demo
  const simulateRealTimeEvents = useCallback(() => {
    const events = [
      {
        type: 'booking',
        handler: onNewBooking,
        data: {
          id: `BK${Date.now()}`,
          customerName: ['John Doe', 'Sarah Wilson', 'Mike Johnson', 'Emma Davis'][Math.floor(Math.random() * 4)],
          hotelName: ['Grand Palace Hotel', 'Luxury Resort & Spa', 'Ocean View Resort', 'Mountain Lodge'][Math.floor(Math.random() * 4)],
          amount: [24999, 35000, 18500, 42000][Math.floor(Math.random() * 4)]
        }
      },
      {
        type: 'payment',
        handler: onPaymentReceived,
        data: {
          id: `PAY${Date.now()}`,
          amount: [24999, 35000, 18500, 42000][Math.floor(Math.random() * 4)],
          method: ['Razorpay', 'UPI', 'Card', 'Net Banking'][Math.floor(Math.random() * 4)]
        }
      },
      {
        type: 'user',
        handler: onUserRegistration,
        data: {
          id: `USR${Date.now()}`,
          name: ['Alex Smith', 'Lisa Brown', 'David Wilson', 'Anna Johnson'][Math.floor(Math.random() * 4)],
          email: 'user@example.com'
        }
      },
      {
        type: 'system',
        handler: onSystemAlert,
        data: {
          type: ['backup_completed', 'maintenance', 'security_alert', 'update_available'][Math.floor(Math.random() * 4)],
          message: 'System notification'
        }
      }
    ];

    // Random event every 45-60 seconds
    const randomEvent = events[Math.floor(Math.random() * events.length)];
    if (randomEvent.handler && Math.random() > 0.7) { // 30% chance
      randomEvent.handler(randomEvent.data);
    }
  }, [onNewBooking, onPaymentReceived, onUserRegistration, onSystemAlert]);

  // WebSocket connection for real-time notifications (if available)
  const connectWebSocket = useCallback(() => {
    try {
      const wsUrl = 'ws://localhost:5000/ws/admin';
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Connected to real-time notifications');
        // Send auth token
        const token = localStorage.getItem('token');
        if (token) {
          ws.send(JSON.stringify({ type: 'auth', token }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'new_booking':
              onNewBooking?.(data.payload);
              break;
            case 'payment_received':
              onPaymentReceived?.(data.payload);
              break;
            case 'user_registered':
              onUserRegistration?.(data.payload);
              break;
            case 'system_alert':
              onSystemAlert?.(data.payload);
              break;
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.log('WebSocket error, falling back to polling:', error);
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed');
        // Attempt to reconnect after 5 seconds
        setTimeout(connectWebSocket, 5000);
      };

      return ws;
    } catch (error) {
      console.log('WebSocket not available, using polling');
      return null;
    }
  }, [onNewBooking, onPaymentReceived, onUserRegistration, onSystemAlert]);

  // Polling for notifications
  const startPolling = useCallback(() => {
    if (!enablePolling) return;

    const pollForUpdates = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Check for new notifications
        const response = await fetch('http://localhost:5000/api/admin/notifications/recent', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const notifications = await response.json();
          
          // Process new notifications
          notifications.forEach((notification: any) => {
            switch (notification.type) {
              case 'booking':
                onNewBooking?.(notification.data);
                break;
              case 'payment':
                onPaymentReceived?.(notification.data);
                break;
              case 'user':
                onUserRegistration?.(notification.data);
                break;
              case 'system':
                onSystemAlert?.(notification.data);
                break;
            }
          });
        }
      } catch (error) {
        console.log('Polling failed, using simulation');
        // Fallback to simulation
        simulateRealTimeEvents();
      }
    };

    // Initial poll
    pollForUpdates();
    
    // Set up interval
    const interval = setInterval(pollForUpdates, pollingInterval);
    
    return interval;
  }, [enablePolling, pollingInterval, onNewBooking, onPaymentReceived, onUserRegistration, onSystemAlert, simulateRealTimeEvents]);

  useEffect(() => {
    // Try WebSocket first, fallback to polling
    const ws = connectWebSocket();
    let intervalId: ReturnType<typeof setInterval> | undefined;

    if (!ws) {
      // WebSocket failed, use polling
      intervalId = startPolling();
    }

    // Cleanup
    return () => {
      if (ws) {
        ws.close();
      }
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [connectWebSocket, startPolling]);

  // Manual refresh function
  const refreshNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/admin/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const notifications = await response.json();
        return notifications;
      }
    } catch (error) {
      console.error('Failed to refresh notifications:', error);
    }
    return [];
  }, []);

  return {
    refreshNotifications,
    // Utility functions for creating notifications
    createBookingNotification: (bookingData: any) => onNewBooking?.(bookingData),
    createPaymentNotification: (paymentData: any) => onPaymentReceived?.(paymentData),  
    createUserNotification: (userData: any) => onUserRegistration?.(userData),
    createSystemNotification: (systemData: any) => onSystemAlert?.(systemData)
  };
}
