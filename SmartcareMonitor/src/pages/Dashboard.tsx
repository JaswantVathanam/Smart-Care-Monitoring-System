import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Heart, Thermometer, Gauge, Bell, CircleCheck, CircleAlert } from 'lucide-react';
import { useSerialConnection } from '@/hooks/use-serial-connection';
import { ChartLine } from 'lucide-react';

// Define interface for sensor data
interface SensorData {
  accelerometer: {
    x: number;
    y: number;
    z: number;
  };
  gyroscope: {
    x: number;
    y: number;
    z: number;
  };
  presence: boolean;
  heartRate: number | string;
  spo2: number | string;
  temperatureC: number;
  temperatureF: number;
  ECG_signal?: number;
  ECG_leads?: string;
  BPM: number;
  message?: string;
  timestamp: number;
}

// Define interface for chart data
interface ChartData {
  time: string;
  heartRate: number;
  temperature: number;
  spo2: number;
  ecgValue: number;
}

const Dashboard = () => {
  const [data, setData] = useState<SensorData | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const { toast } = useToast();
  const { isConnected, connect, connectionStatus, latestData } = useSerialConnection("COM3", 115200);

  // Update data when new readings come in
  useEffect(() => {
    if (latestData) {
      try {
        const parsedData = JSON.parse(latestData);
        const timestamp = Date.now();
        setData({ ...parsedData, timestamp });

        // Update chart data with timestamp
        const time = new Date().toLocaleTimeString();
        const heartRate = typeof parsedData.heartRate === 'number' ? parsedData.heartRate : 0;
        const temperature = parsedData.temperatureC || 0;
        const spo2 = typeof parsedData.spo2 === 'number' ? parsedData.spo2 : 0;
        const ecgValue = parsedData.ECG_signal || 0;

        setChartData(prev => {
          const newData = [...prev, { time, heartRate, temperature, spo2, ecgValue }];
          // Keep only the last 60 data points (1 minute of data)
          return newData.slice(-60);
        });

        // Check for abnormal values and show notifications
        checkAbnormalValues(parsedData);
      } catch (error) {
        console.error('Error parsing data:', error);
      }
    }
  }, [latestData]);

  // Handle connection button click
  const handleConnectClick = () => {
    connect();
  };

  // Check for abnormal values and show notifications
  const checkAbnormalValues = (data: SensorData) => {
    // Check heart rate
    if (typeof data.heartRate === 'number') {
      if (data.heartRate > 100) {
        toast({
          title: "High Heart Rate Detected",
          description: `Current heart rate is ${data.heartRate} BPM, which is above normal range.`,
          variant: "destructive",
        });
      } else if (data.heartRate < 60) {
        toast({
          title: "Low Heart Rate Detected",
          description: `Current heart rate is ${data.heartRate} BPM, which is below normal range.`,
          variant: "destructive",
        });
      }
    }

    // Check temperature
    if (data.temperatureC > 37.5) {
      toast({
        title: "Elevated Temperature",
        description: `Current temperature is ${data.temperatureC.toFixed(1)}°C, which is above normal.`,
        variant: "destructive",
      });
    } else if (data.temperatureC < 36.0) {
      toast({
        title: "Low Temperature",
        description: `Current temperature is ${data.temperatureC.toFixed(1)}°C, which is below normal.`,
        variant: "destructive",
      });
    }

    // Check SpO2
    if (typeof data.spo2 === 'number' && data.spo2 < 95) {
      toast({
        title: "Low Blood Oxygen Level",
        description: `Current SpO₂ is ${data.spo2}%, which is below normal range.`,
          variant: "destructive",
        });
      }
    
      // Check BPM from ECG for stress detection
      if (data.BPM > 120) {
        toast({
          title: "Possible Stress Detected",
          description: `ECG derived BPM is ${data.BPM}, which indicates possible stress.`,
          variant: "destructive",
        });
      }
    };
  
    // Function to get status color based on value
    const getHeartRateStatusColor = (hr: number | string): string => {
      if (typeof hr !== 'number') return 'text-destructive';
      if (hr < 60) return 'text-destructive';
      if (hr > 100) return 'text-destructive';
      return 'text-success';
    };
  
    const getSpo2StatusColor = (spo2: number | string): string => {
      if (typeof spo2 !== 'number') return 'text-destructive';
      if (spo2 < 95) return 'text-destructive';
      return 'text-success';
    };
  
    const getTemperatureStatusColor = (temp: number): string => {
      if (temp > 37.5) return 'text-destructive';
      if (temp < 36.0) return 'text-destructive';
      return 'text-success';
    };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Health Monitoring Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className={`inline-flex h-2 w-2 rounded-full ${isConnected ? 'bg-success' : 'bg-destructive'} animate-pulse-custom`}></span>
          <button 
            className={`px-4 py-2 rounded-md text-white ${isConnected ? 'bg-success' : 'bg-primary'}`}
            onClick={handleConnectClick}
          >
            {isConnected ? 'Connected' : 'Connect to Device'}
          </button>
        </div>
      </div>

      {/* Connection status */}
      <div className="bg-accent/30 rounded-md p-4 text-sm">
        <p className="flex items-center gap-2">
          {isConnected ? (
            <>
              <CircleCheck className="h-4 w-4 text-success" />
              <span>Connected to COM3 at 115200 baud rate</span>
            </>
          ) : (
            <>
              <CircleAlert className="h-4 w-4 text-destructive" />
              <span>{connectionStatus}</span>
            </>
          )}
        </p>
      </div>

      {/* Health metrics cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Heart Rate Card */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Heart className="h-4 w-4 mr-2 text-destructive" /> 
              Heart Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {typeof data?.heartRate === 'number' ? `${data.heartRate} BPM` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getHeartRateStatusColor(data.heartRate) : ''}`}>
              {typeof data?.heartRate === 'number' ? 
                (data.heartRate > 100 ? 'Above normal range' : 
                 data.heartRate < 60 ? 'Below normal range' : 'Normal range') : 
                'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={typeof data?.heartRate === 'number' ? 
                Math.min(Math.max((data.heartRate / 200) * 100, 0), 100) : 0} 
            />
          </CardContent>
        </Card>

        {/* SpO2 Card */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Gauge className="h-4 w-4 mr-2 text-info" /> 
              Blood Oxygen (SpO₂)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {typeof data?.spo2 === 'number' ? `${data.spo2}%` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getSpo2StatusColor(data.spo2) : ''}`}>
              {typeof data?.spo2 === 'number' ? 
                (data.spo2 < 95 ? 'Below normal range' : 'Normal range') : 
                'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={typeof data?.spo2 === 'number' ? data.spo2 : 0} 
            />
          </CardContent>
        </Card>

        {/* Temperature Card */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <Thermometer className="h-4 w-4 mr-2 text-warning" /> 
              Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.temperatureC ? `${data.temperatureC.toFixed(1)}°C` : 'No data'}
            </div>
            <p className={`text-xs ${data ? getTemperatureStatusColor(data.temperatureC) : ''}`}>
              {data?.temperatureC ? 
                (data.temperatureC > 37.5 ? 'Above normal range' : 
                 data.temperatureC < 36.0 ? 'Below normal range' : 'Normal range') : 
                'Waiting for data...'}
            </p>
            <Progress 
              className="h-2 mt-3" 
              value={data?.temperatureC ? 
                Math.min(Math.max(((data.temperatureC - 35) / 5) * 100, 0), 100) : 0} 
            />
          </CardContent>
        </Card>

        {/* ECG Card */}
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center">
              <ChartLine className="h-4 w-4 mr-2 text-primary" /> 
              ECG Signal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data?.BPM ? `${data.BPM} BPM` : 'No data'}
            </div>
            <p className={`text-xs ${data?.BPM && data.BPM > 120 ? 'text-destructive' : 'text-success'}`}>
              {data?.BPM ? 
                (data.BPM > 120 ? 'Elevated - Possible stress' : 'Normal rhythm') : 
                'Waiting for data...'}
            </p>
            <div className="text-xs mt-1">
              {data?.ECG_leads ? `Leads status: ${data.ECG_leads}` : ''}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6">
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle>Health Metrics Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }} 
                  interval="preserveStartEnd"
                  tickCount={5}
                />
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
                  stroke="hsl(var(--destructive))" 
                  strokeWidth={2} 
                  dot={false}
                  name="Heart Rate"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="hsl(var(--warning))" 
                  strokeWidth={2} 
                  dot={false}
                  name="Temperature"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="spo2" 
                  stroke="hsl(var(--info))" 
                  strokeWidth={2} 
                  dot={false}
                  name="SpO₂"
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="ecgValue" 
                  stroke="hsl(var(--primary))" 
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

      {/* Motion Sensor Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accelerometer card */}
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Accelerometer Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">X-Axis</div>
                <div className="text-xl font-semibold">{data?.accelerometer?.x || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.accelerometer?.x ? Math.abs(data.accelerometer.x / 50) : 0} />
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Y-Axis</div>
                <div className="text-xl font-semibold">{data?.accelerometer?.y || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.accelerometer?.y ? Math.abs(data.accelerometer.y / 50) : 0} />
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Z-Axis</div>
                <div className="text-xl font-semibold">{data?.accelerometer?.z || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.accelerometer?.z ? Math.abs(data.accelerometer.z / 50) : 0} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Gyroscope card */}
        <Card className="gradient-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Gyroscope Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">X-Axis</div>
                <div className="text-xl font-semibold">{data?.gyroscope?.x || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.gyroscope?.x ? Math.abs(data.gyroscope.x / 500) : 0} />
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Y-Axis</div>
                <div className="text-xl font-semibold">{data?.gyroscope?.y || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.gyroscope?.y ? Math.abs(data.gyroscope.y / 500) : 0} />
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Z-Axis</div>
                <div className="text-xl font-semibold">{data?.gyroscope?.z || '0'}</div>
                <Progress className="h-2 mt-1" value={data?.gyroscope?.z ? Math.abs(data.gyroscope.z / 500) : 0} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Section */}
      <div className="mt-4 p-4 border rounded-md bg-accent/30">
        <div className="flex items-center space-x-2">
          <Bell className="h-4 w-4" />
          <span className="text-sm">
            {data ? 
              `Last updated: ${new Date(data.timestamp).toLocaleTimeString()}` : 
              'Waiting for data from ESP32...'}
          </span>
        </div>
        <div className="mt-2 text-sm">
          {data?.presence === false && <p className="text-warning">No presence detected. Some sensors on hold.</p>}
          {data?.message && <p className="text-muted-foreground">{data.message}</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
