// src/components/HomePage.tsx
import React from "react";
import { Link } from "react-router-dom";
import { Monitor } from "lucide-react";
import { ArrowRight } from "lucide-react";

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white">
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          {/* Logo icon; replace with your logo image if available */}
          <Monitor className="w-10 h-10 text-blue-600" />
          <span className="text-3xl font-bold text-gray-800">SmartCare</span>
        </div>
        <Link
          to="/dashboard"
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Go to Dashboard
        </Link>
      </header>

      {/* Main Hero Section */}
      <main className="max-w-7xl mx-auto px-8 py-12 flex flex-col md:flex-row items-center gap-8">
        {/* Left content: Headline, description and call-to-action */}
        <section className="flex-1 space-y-6">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900">
            Healthcare Monitoring Made Simple
          </h1>
          <p className="text-lg text-gray-700">
            Advanced health metrics monitoring with real-time data visualization and intelligent alerts for proactive healthcare management.
          </p>
          <Link
            to="/dashboard"
            className="mt-4 inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition"
          >
            View Dashboard
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </section>

        {/* Right content: Health Metrics Preview Card */}
        <section className="flex-1">
          <div className="bg-white rounded-xl shadow-2xl p-8">
            <h2 className="text-2xl font-semibold text-blue-600">Health Metrics Preview</h2>
            <ul className="mt-4 space-y-3 text-gray-700">
              <li>
                <strong>Heart Rate:</strong> 78 BPM <span className="text-sm text-gray-500">(Normal Range)</span>
              </li>
              <li>
                <strong>SpO₂:</strong> 98% <span className="text-sm text-gray-500">(Normal Range)</span>
              </li>
              <li>
                <strong>Temperature:</strong> 36.8°C <span className="text-sm text-gray-500">(Normal Range)</span>
              </li>
              <li>
                <strong>ECG:</strong> Normal Rhythm <span className="text-sm text-gray-500">(Normal Range)</span>
              </li>
            </ul>
            <p className="mt-6 text-sm text-gray-500">
              Connect your ESP32 device to see real-time data.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-4 bg-gray-50 text-center text-gray-600">
        &copy; {new Date().getFullYear()} SmartCare Monitor
      </footer>
    </div>
  );
};

export default HomePage;
