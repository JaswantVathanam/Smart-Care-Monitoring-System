// backend/server.js

const { SerialPort } = require('serialport'); // Use named export
const { ReadlineParser } = require('@serialport/parser-readline'); // Use the proper parser export
const express = require('express');
const cors = require('cors');

const app = express();
const httpPort = 3000;

// Enable CORS so that the frontend can fetch data without issues.
app.use(cors());

// Global variable to store the latest sensor data
let latestSensorData = { message: "No data yet" };

// ********* Configure Serial Connection *********
// Replace 'COM3' with your Arduino's actual COM port.
const portName = "COM3";
const baudRate = 115200;

// Note the updated constructor syntax: pass an object with 'path' and 'baudRate'
const port = new SerialPort({ path: portName, baudRate }, (err) => {
  if (err) {
    return console.error("Error opening port:", err.message);
  }
});

// Set up a readline parser—assumes each Arduino JSON object ends with a newline.
const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

// Continuously read data from the serial port.
parser.on('data', (line) => {
  console.log("Raw data from Arduino:", line);
  try {
    // Assuming Arduino outputs one JSON object per line.
    const data = JSON.parse(line);
    latestSensorData = data;
  } catch (e) {
    console.error("Error parsing JSON:", e);
  }
});

// ********* Express API Endpoint *********

// GET endpoint to retrieve the latest sensor data.
app.get('/sensor-data', (req, res) => {
  res.json(latestSensorData);
});

app.listen(httpPort, () => {
  console.log(`Backend server running on http://localhost:${httpPort}`);
});
