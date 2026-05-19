// src/components/SensorDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Heart, Thermometer, Gauge, Bell, ChartLine } from 'lucide-react';

// Define the interface for sensor data from backend
interface SensorData {
  accelerometer: { x: number; y: number; z: number };
  gyroscope: { x: number; y: number; z: number };
  // Vital signs – might be undefined if no data is received
  heartRate?: number | string;
  spo2?: number | string;
  temperatureC?: number;
  temperatureF?: number;
  ECG_signal?: number;
  ECG_leads?: string;
  BPM?: number;
  // Presence indicator and optional status message
  presence: boolean;
  message?: string;
  timestamp: number;
}

// Define the interface for chart data
interface ChartData {
  time: string;
  heartRate: number;
  temperature: number;
  spo2: number;
  ecgValue: number;
}

const SensorDashboard: React.FC = () => {
  const [data, setData] = useState<SensorData | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const { toast } = useToast();

  // Poll the backend every second for sensor data
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetch("http://localhost:3000/sensor-data")
        .then(res => res.json())
        .then(json => {
          const timestamp = Date.now();
          setData({ ...json, timestamp });

          // Prepare data for the trending chart (using heart rate as an example)
          const timeLabel = new Date().toLocaleTimeString();
          const heartRate = typeof json.heartRate === 'number' ? json.heartRate : 0;
          const temperature = json.temperatureC || 0;
          const spo2 = typeof json.spo2 === 'number' ? json.spo2 : 0;
          const ecgValue = json.ECG_signal || 0;

          setChartData(prev => {
            const newData = [...prev, { time: timeLabel, heartRate, temperature, spo2, ecgValue }];
            // Keep only the most recent 60 data points (approximately one minute)
            return newData.slice(-60);
          });

          // Check for abnormal values and show notifications
          checkAbnormalValues(json);
        })
        .catch(err => console.error("Error fetching sensor data:", err));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // Function to check sensor values and trigger toast notifications when values are abnormal
  const checkAbnormalValues = (sensor: SensorData) => {
    // Heart rate notifications
    if (typeof sensor.heartRate === 'number') {
      if (sensor.heartRate > 100) {
        toast({
          title: "High Heart Rate Detected",
          description: `Current heart rate is ${sensor.heartRate} BPM, which is above the normal range.`,
          variant: "destructive",
        });
      } else if (sensor.heartRate < 60) {
        toast({
          title: "Low Heart Rate Detected",
          description: `Current heart rate is ${sensor.heartRate} BPM, which is below the normal range.`,
          variant: "destructive",
        });
      }
    }

    // Temperature notifications
    if (sensor.temperatureC !== undefined) {
      if (sensor.temperatureC > 37.5) {
        toast({
          title: "Elevated Temperature",
          description: `Current temperature is ${sensor.temperatureC.toFixed(1)}°C, which is above normal.`,
          variant: "destructive",
        });
      } else if (sensor.temperatureC < 36.0) {
        toast({
          title: "Low Temperature",
          description: `Current temperature is ${sensor.temperatureC.toFixed(1)}°C, which is below normal.`,
          variant: "destructive",
        });
      }
    }

    // SpO₂ notifications
    if (typeof sensor.spo2 === 'number' && sensor.spo2 < 95) {
      toast({
        title: "Low Blood Oxygen Level",
        description: `Current SpO₂ is ${sensor.spo2}%, which is below the normal range.`,
        variant: "destructive",
      });
    }

    // BPM from ECG notifications for potential stress
    if (sensor.BPM && sensor.BPM > 120) {
      toast({
        title: "Possible Stress Detected",
        description: `ECG derived BPM is ${sensor.BPM}, which may indicate stress.`,
        variant: "destructive",
      });
    }
  };

  // Helper functions that return colors (or Tailwind CSS classes) based on sensor values
  const getHeartRateStatusColor = (hr: number | string): string => {
    if (typeof hr !== 'number') return 'text-destructive';
    return hr < 60 || hr > 100 ? 'text-destructive' : 'text-success';
  };

  const getSpo2StatusColor = (spo2: number | string): string => {
    if (typeof spo2 !== 'number') return 'text-destructive';
    return spo2 < 95 ? 'text-destructive' : 'text-success';
  };

  const getTemperatureStatusColor = (temp: number): string => {
    return temp > 37.5 || temp < 36.0 ? 'text-destructive' : 'text-success';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">SmartCare Health Monitoring Dashboard</h1>
      </div>

      {/* Vital Signs Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Heart Rate */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Heart className="h-4 w-4 mr-2 text-destructive" /> Heart Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {typeof data?.heartRate === 'number' ? `${data.heartRate} BPM` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getHeartRateStatusColor(data.heartRate ?? '') : ''}`}>
              {typeof data?.heartRate === 'number'
                ? data.heartRate > 100
                  ? 'Above normal range'
                  : data.heartRate < 60
                  ? 'Below normal range'
                  : 'Normal'
                : 'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={
                typeof data?.heartRate === 'number'
                  ? Math.min(Math.max((Number(data.heartRate) / 200) * 100, 0), 100)
                  : 0
              }
            />
          </CardContent>
        </Card>

        {/* Blood Oxygen (SpO₂) */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Gauge className="h-4 w-4 mr-2 text-info" /> SpO₂
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {typeof data?.spo2 === 'number' ? `${data.spo2}%` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getSpo2StatusColor(data.spo2 ?? '') : ''}`}>
              {typeof data?.spo2 === 'number'
                ? data.spo2 < 95
                  ? 'Below normal'
                  : 'Normal'
                : 'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={typeof data?.spo2 === 'number' ? Number(data.spo2) : 0}
            />
          </CardContent>
        </Card>

        {/* Temperature */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Thermometer className="h-4 w-4 mr-2 text-warning" /> Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.temperatureC ? `${data.temperatureC.toFixed(1)}°C` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getTemperatureStatusColor(data.temperatureC ?? 0) : ''}`}>
              {data?.temperatureC
                ? data.temperatureC > 37.5
                  ? 'Above normal'
                  : data.temperatureC < 36.0
                  ? 'Below normal'
                  : 'Normal'
                : 'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={
                data?.temperatureC
                  ? Math.min(Math.max(((data.temperatureC - 35) / 5) * 100, 0), 100)
                  : 0
              }
            />
          </CardContent>
        </Card>

        {/* ECG Signal */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <ChartLine className="h-4 w-4 mr-2 text-primary" /> ECG Signal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.BPM ? `${data.BPM} BPM` : 'No data'}
            </div>
            <p className={`text-xs ${data?.BPM && data.BPM > 120 ? 'text-destructive' : 'text-success'}`}>
              {data?.BPM
                ? data.BPM > 120
                  ? 'Elevated - Possible stress'
                  : 'Normal'
                : 'Waiting for data...'}
            </p>
            {data?.ECG_leads && (
              <div className="text-xs mt-1">Leads status: {data.ECG_leads}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Health Metrics Trends Chart */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle>Health Metrics Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="time" tick={{ fontSize: 12 }} interval="preserveStartEnd" tickCount={5} />
                <YAxis yAxisId="left" orientation="left" />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px' }}
                  formatter={(value, name) => {
                    if (name === 'heartRate') return [`${value} BPM`, 'Heart Rate'];
                    if (name === 'temperature') return [`${value}°C`, 'Temperature'];
                    if (name === 'spo2') return [`${value}%`, 'SpO₂'];
                    if (name === 'ecgValue') return [`${value}`, 'ECG Signal'];
                    return [value, name];
                  }}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="heartRate" 
                  stroke="#0078D4" 
                  strokeWidth={2} 
                  dot={false} 
                  name="Heart Rate"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#FFA500" 
                  strokeWidth={2} 
                  dot={false} 
                  name="Temperature"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="spo2" 
                  stroke="#17a2b8"
                  strokeWidth={2} 
                  dot={false} 
                  name="SpO₂"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="ecgValue" 
                  stroke="#6f42c1" 
                  strokeWidth={1} 
                  dot={false} 
                  name="ECG Signal"
                  opacity={0.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Motion Sensor Data: Accelerometer & Gyroscope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accelerometer Data Card */}
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Accelerometer Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {['X-Axis', 'Y-Axis', 'Z-Axis'].map((axis, index) => (
                <div key={axis} className="text-center">
                  <div className="text-sm text-muted-foreground">{axis}</div>
                  <div className="text-xl font-semibold">
                    {data ? data.accelerometer[['x', 'y', 'z'][index] as 'x' | 'y' | 'z'] : '0'}
                  </div>
                  <Progress 
                    className="h-2 mt-1" 
                    value={
                      data
                        ? Math.abs(data.accelerometer[['x', 'y', 'z'][index] as keyof typeof data.accelerometer] / (index === 2 ? 50 : 50))
                        : 0
                    } 
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gyroscope Data Card */}
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Gyroscope Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {['X-Axis', 'Y-Axis', 'Z-Axis'].map((axis, idx) => (
                <div key={axis} className="text-center">
                  <div className="text-sm text-muted-foreground">{axis}</div>
                  <div className="text-xl font-semibold">
                    {data ? data.gyroscope[['x', 'y', 'z'][idx] as 'x' | 'y' | 'z'] : '0'}
                  </div>
                  <Progress 
                    className="h-2 mt-1" 
                    value={
                      data
                        ? Math.abs(data.gyroscope[['x', 'y', 'z'][idx] as 'x' | 'y' | 'z'] / 500)
                        : 0
                    } 
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Section */}
      <div className="mt-4 p-4 border rounded-md bg-accent/30">
        <div className="flex items-center space-x-2">
          <Bell className="h-4 w-4" />
          <span className="text-sm">
            {data 
              ? `Last updated: ${new Date(data.timestamp).toLocaleTimeString()}` 
              : 'Waiting for data from ESP32...'}
          </span>
        </div>
        <div className="mt-2 text-sm">
          {data?.presence === false && (
            <p className="text-warning">No presence detected. Some sensors are on hold.</p>
          )}
          {data?.message && (
            <p className="text-muted-foreground">{data.message}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SensorDashboard;