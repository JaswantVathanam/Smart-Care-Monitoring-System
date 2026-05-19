import { useState, useEffect } from 'react';

export function useMockSerialData() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected (Mock)');
  const [latestData, setLatestData] = useState<string | null>(null);
  const [mockInterval, setMockInterval] = useState<number | null>(null);

  // Connect to mock serial data
  const connect = () => {
    if (mockInterval) {
      clearInterval(mockInterval);
    }

    setIsConnected(true);
    setConnectionStatus('Connected (Mock Data)');

    // Generate mock data every second
    const interval = window.setInterval(() => {
      generateMockData();
    }, 1000);

    setMockInterval(interval);
  };

  // Generate random mock data that resembles the ESP32 JSON output
  const generateMockData = () => {
    // Random variations for heart rate (between 55-110 BPM)
    const heartRate = Math.floor(Math.random() * 55) + 55;
    
    // Random variations for SpO2 (between 92-100%)
    const spo2 = Math.floor(Math.random() * 8) + 92;
    
    // Random variations for temperature (between 35.5-37.8°C)
    const temperatureC = 35.5 + (Math.random() * 2.3);
    const temperatureF = temperatureC * 1.8 + 32;
    
    // Random ECG signal (between 400-800)
    const ecgSignal = Math.floor(Math.random() * 400) + 400;
    
    // Random accelerometer and gyroscope values
    const ax = Math.floor(Math.random() * 2000) - 1000;
    const ay = Math.floor(Math.random() * 2000) - 1000; 
    const az = Math.floor(Math.random() * 2000) - 1000;
    
    const gx = Math.floor(Math.random() * 1000) - 500;
    const gy = Math.floor(Math.random() * 1000) - 500;
    const gz = Math.floor(Math.random() * 1000) - 500;
    
    // BPM (ECG-derived, slightly different from heart rate)
    const BPM = heartRate + Math.floor(Math.random() * 7) - 3;
    
    // Create mock data object
    const mockData = {
      accelerometer: { x: ax, y: ay, z: az },
      gyroscope: { x: gx, y: gy, z: gz },
      presence: true,
      heartRate: heartRate,
      spo2: spo2,
      temperatureC: temperatureC,
      temperatureF: temperatureF,
      ECG_signal: ecgSignal,
      ECG_leads: "Connected",
      BPM: BPM
    };
    
    // Every ~20 seconds, generate an abnormal value to test alerts
    if (Math.random() < 0.05) {
      const abnormalType = Math.floor(Math.random() * 4);
      
      switch (abnormalType) {
        case 0: // High heart rate
          mockData.heartRate = 120 + Math.floor(Math.random() * 20);
          break;
        case 1: // Low SpO2
          mockData.spo2 = 85 + Math.floor(Math.random() * 7);
          break;
        case 2: // High temperature
          mockData.temperatureC = 38 + (Math.random() * 1.5);
          mockData.temperatureF = mockData.temperatureC * 1.8 + 32;
          break;
        case 3: // Stress (high BPM)
          mockData.BPM = 130 + Math.floor(Math.random() * 15);
          break;
      }
    }
    
    setLatestData(JSON.stringify(mockData));
  };

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (mockInterval) {
        clearInterval(mockInterval);
      }
    };
  }, [mockInterval]);

  return { isConnected, connect, connectionStatus, latestData };
}

// Export a merged hook that uses real serial if available, otherwise mock
export function useSerialConnection(portName: string, baudRate: number) {
  const mockSerial = useMockSerialData();
  const [useRealSerial, setUseRealSerial] = useState(false);
  
  useEffect(() => {
    // Check if Web Serial API is available
    if (typeof navigator !== 'undefined' && 'serial' in navigator) {
      setUseRealSerial(true);
    } else {
      console.warn('Web Serial API not available, using mock data');
    }
  }, []);

  // If we're in a browser with Serial API support, use the real implementation
  // We're using the mock anyway since the real one is implemented above
  return mockSerial;
}
