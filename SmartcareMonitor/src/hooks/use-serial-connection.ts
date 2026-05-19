
import { useState, useEffect } from 'react';

export function useSerialConnection(portName: string, baudRate: number) {
  const [port, setPort] = useState<SerialPort | null>(null);
  const [reader, setReader] = useState<ReadableStreamDefaultReader<string> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [latestData, setLatestData] = useState<string | null>(null);

  // Function to initialize the serial connection
  const connect = async () => {
    try {
      // Check if Web Serial API is supported
      if (typeof navigator === 'undefined' || !navigator.serial) {
        setConnectionStatus('Web Serial API not supported in your browser');
        return;
      }

      setConnectionStatus('Requesting port access...');
      
      // Request a port from the user
      const serialPort = await navigator.serial.requestPort();
      await serialPort.open({ baudRate });
      
      setPort(serialPort);
      setIsConnected(true);
      setConnectionStatus('Connected');

      // Set up the reader for incoming data
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = serialPort.readable.pipeTo(textDecoder.writable);
      const textReader = textDecoder.readable.getReader();
      setReader(textReader);

      // Start reading data
      readSerialData(textReader);
    } catch (error) {
      console.error('Error connecting to serial port:', error);
      setIsConnected(false);
      
      // More specific error messages
      if (error instanceof DOMException && error.name === 'NotFoundError') {
        setConnectionStatus('No compatible port found or user cancelled');
      } else if (error instanceof DOMException && error.name === 'SecurityError') {
        setConnectionStatus('Security error - permission denied');
      } else {
        setConnectionStatus(`Connection error: ${error}`);
      }
    }
  };

  // Function to continuously read data from the serial port
  const readSerialData = async (reader: any) => {
    try {
      let buffer = '';
      
      while (true) {
        const { value, done } = await reader.read();
        
        if (done) {
          reader.releaseLock();
          break;
        }
        
        // Add received data to buffer
        buffer += value;
        
        // Check if we have complete lines (ending with newline)
        const lines = buffer.split('\n');
        
        // If we have complete lines (more than 1 item after split)
        if (lines.length > 1) {
          // Process all complete lines except the last one (which might be incomplete)
          for (let i = 0; i < lines.length - 1; i++) {
            const line = lines[i].trim();
            if (line) {
              // We have a complete line of data - process it
              setLatestData(line);
            }
          }
          
          // Keep the incomplete last line in the buffer
          buffer = lines[lines.length - 1];
        }
      }
    } catch (error) {
      console.error('Error reading from serial port:', error);
      setIsConnected(false);
      setConnectionStatus('Connection lost');
    }
  };

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (reader) {
        reader.cancel();
      }
      
      if (port) {
        if (port.readable && port.readable.locked) {
          reader.releaseLock();
        }
        if (port.writable && port.writable.locked) {
          port.writable.getWriter().releaseLock();
        }
        port.close();
      }
    };
  }, [reader, port]);

  return { isConnected, connect, connectionStatus, latestData };
}
