"use client";

import React, { useState, useRef, useEffect } from 'react';

// Types for data
type DailyActivity = { day: string; views: number; clicks: number; };
type BarChartProps = { data: DailyActivity[]; maxViews: number; };
type ClickRateData = { day: string; clickRate: number; };
type ClickRateChartProps = { data: ClickRateData[]; };

// A simulated backend API call
const fetchInsightsData = async () => {
  return new Promise(resolve => {
    // Simulate network delay
    setTimeout(() => {
      resolve({
        insightsData: { totalViews: 1250, totalClicks: 450, subscribers: 85 },
        dailyActivity: [
          { day: 'Mon', views: 50, clicks: 20 },
          { day: 'Tue', views: 75, clicks: 35 },
          { day: 'Wed', views: 60, clicks: 25 },
          { day: 'Thu', views: 90, clicks: 40 },
          { day: 'Fri', views: 80, clicks: 38 },
          { day: 'Sat', views: 120, clicks: 60 },
          { day: 'Sun', views: 110, clicks: 55 },
        ],
      });
    }, 1500); // 1.5 second delay
  });
};

// Bar chart component
const BarChart: React.FC<BarChartProps> = ({ data, maxViews }) => (
  <div className="mt-4">
    {/* Legend */}
    <div className="flex justify-center space-x-4 text-sm font-medium mb-4">
      <div className="flex items-center">
        <span className="w-3 h-3 bg-blue-300 rounded-full mr-1"></span>
        <span>Views</span>
      </div>
      <div className="flex items-center">
        <span className="w-3 h-3 bg-blue-600 rounded-full mr-1"></span>
        <span>Clicks</span>
      </div>
    </div>
    <div className="flex items-end h-40 relative">
      {data.map((item, idx) => (
        <div key={idx} className="flex-1 flex flex-col items-center relative mx-1">
          {/* Container for the bars */}
          <div className="flex items-end h-full w-full justify-center">
            {/* Views bar */}
            <div className="flex flex-col items-center mx-1">
              <div className="bg-blue-300 w-3 rounded-t-full transition-all duration-300" style={{ height: `${(item.views / maxViews) * 100}%` }} />
            </div>
            {/* Clicks bar */}
            <div className="flex flex-col items-center mx-1">
              <div className="bg-blue-600 w-3 rounded-t-full transition-all duration-300" style={{ height: `${(item.clicks / maxViews) * 100}%` }} />
            </div>
          </div>
          <span className="text-xs text-gray-500 mt-2">{item.day}</span>
        </div>
      ))}
    </div>
  </div>
);

// Line chart component
const ClickRateChart: React.FC<ClickRateChartProps> = ({ data }) => {
  const maxClickRate = Math.max(...data.map(d => d.clickRate));
  const points = data.map((d, i) => `${(i / (data.length - 1)) * 100},${100 - (d.clickRate / maxClickRate) * 100}`).join(' ');

  return (
    <div className="h-40 mt-4 relative">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline fill="none" stroke="#2563EB" strokeWidth="2" points={points} />
      </svg>
      <div className="absolute top-0 left-0 w-full h-full flex justify-between items-end text-gray-500 text-xs px-1 pb-1">
        {data.map((d, i) => <span key={i} className="text-center">{d.day}</span>)}
      </div>
    </div>
  );
};

// Main App component
const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeActivityTab, setActiveActivityTab] = useState<'viewsClicks' | 'clickRate'>('viewsClicks');
  const [isHeaderDropdownOpen, setIsHeaderDropdownOpen] = useState(false);
  const [isActivityDropdownOpen, setIsActivityDropdownOpen] = useState(false);
  const [selectedHeaderPeriod, setSelectedHeaderPeriod] = useState('Lifetime');
  const [selectedActivityPeriod, setSelectedActivityPeriod] = useState('Last 7 days');
  
  const [insightsData, setInsightsData] = useState({ totalViews: 0, totalClicks: 0, subscribers: 0 });
  const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>([]);

  const headerDropdownRef = useRef<HTMLDivElement>(null);
  const activityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch data from the simulated backend
    const getData = async () => {
      setLoading(true);
      try {
        const result = await fetchInsightsData() as { insightsData: { totalViews: number, totalClicks: number, subscribers: number }, dailyActivity: DailyActivity[] };
        setInsightsData(result.insightsData);
        setDailyActivity(result.dailyActivity);
      } catch (error) {
        console.error("Failed to fetch insights data:", error);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);

  const clickRate = insightsData.totalViews > 0 ? ((insightsData.totalClicks / insightsData.totalViews) * 100).toFixed(2) : '0';
  const maxViews = Math.max(...dailyActivity.map(d => d.views));
  const dailyClickRateData: ClickRateData[] = dailyActivity.map(d => ({ day: d.day, clickRate: d.views > 0 ? (d.clicks / d.views) * 100 : 0 }));

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerDropdownRef.current && !headerDropdownRef.current.contains(e.target as Node)) {
        setIsHeaderDropdownOpen(false);
      }
      if (activityDropdownRef.current && !activityDropdownRef.current.contains(e.target as Node)) {
        setIsActivityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHeaderPeriodSelect = (period: string) => {
    setSelectedHeaderPeriod(period);
    setIsHeaderDropdownOpen(false);
  };

  const handleActivityPeriodSelect = (period: string) => {
    setSelectedActivityPeriod(period);
    setIsActivityDropdownOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans p-4 space-y-6">
      {/* Header */}
      <div className="bg-gray-50 p-6 rounded-xl shadow-sm flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Insights</h2>
        <div className="relative" ref={headerDropdownRef}>
          <button
            onClick={() => setIsHeaderDropdownOpen(prev => !prev)}
            className="bg-gray-100 px-4 py-2 rounded-full shadow-sm text-gray-700 hover:bg-gray-200 transition flex items-center space-x-2"
          >
            <span>{selectedHeaderPeriod}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-gray-400">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 13l-4-4h8l-4 4z"/>
            </svg>
            <span>▼</span>
          </button>
          {isHeaderDropdownOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white shadow-md rounded-md z-10">
              {['Last 7 days', 'Last 30 days', 'Lifetime'].map(period => (
                <a
                  key={period}
                  href="#"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  onClick={(e) => { e.preventDefault(); handleHeaderPeriodSelect(period); }}
                >
                  {period}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Lifetime Metrics */}
      
      {loading ? (
  <div className="flex justify-center items-center h-48 bg-white rounded-2xl shadow-lg">
    <p className="text-gray-500 font-medium">Loading data...</p>
  </div>
) : (
  <div className="bg-white p-6 rounded-2xl shadow-lg flex flex-col gap-4">
    {/* Lifetime Heading */}
    <h3 className="text-2xl font-bold text-gray-800">Lifetime</h3>

    {/* Metrics container with equal spacing */}
    <div className="flex flex-wrap justify-between gap-4">
      
      {/* Views */}
      <div className="flex items-center space-x-2">
        <div className="p-2 bg-gray-200 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-gray-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.577 3.01 9.964 7.822a1.012 1.012 0 010 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.577-3.01-9.964-7.822z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="text-2xl font-bold text-gray-800">{insightsData.totalViews} <span className="text-sm font-normal">Views</span></p>
      </div>

      {/* Clicks */}
      <div className="flex items-center space-x-2">
        <div className="p-2 bg-gray-200 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-600">
            <path d="M14.653 2.518L9.043 8.127a3.541 3.541 0 00-4.99 4.989L9.61 17.755l-2.001 2.001a1.2 1.2 0 00.849 2.051h7.792a1.2 1.2 0 00.848-2.05L13.88 17.74l3.551-3.551a3.541 3.541 0 000-4.989l-2.778-2.778a.75.75 0 00-1.061 1.061L15.37 11.233a1.541 1.541 0 010 2.181l-3.214 3.214-.002.002a.75.75 0 00-1.061 1.06L14.653 18.52a.75.75 0 001.06-1.06L13.06 14.24a.75.75 0 00.53-1.282l2.778-2.777a2.041 2.041 0 012.887 0l1.061 1.061a.75.75 0 001.061-1.061l-1.06-1.06a3.541 3.541 0 000-4.989L14.653 2.518z"/>
          </svg>
        </div>
        <p className="text-2xl font-bold text-gray-800">{insightsData.totalClicks} <span className="text-sm font-normal">Clicks</span></p>
      </div>

      {/* Click rate */}
      <div className="flex items-center space-x-2">
        <div className="p-2 bg-gray-200 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-gray-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.5l1.5 1.5m0 0l2.25 2.25m-2.25-2.25l-2.25 2.25m9 3l1.5-1.5m0 0l2.25-2.25m-2.25 2.25l-2.25-2.25M6.75 19.5h-1.5M19.5 5.25h-1.5M12 6.75a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
          </svg>
        </div>
        <p className="text-2xl font-bold text-gray-800">{clickRate}% <span className="text-sm font-normal">Click rate</span></p>
      </div>

      {/* Subscribers */}
      <div className="flex items-center space-x-2">
        <div className="p-2 bg-gray-200 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-gray-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.75c-3.243 0-6.236-1.554-7.954-4.01A9.75 9.75 0 019 12a9.75 9.75 0 011.046-2.74C11.764 7.29 14.757 5.75 18 5.75s6.236 1.554 7.954 4.01a9.75 9.75 0 010 2.74c-1.718 2.456-4.711 4.01-7.954 4.01z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="text-2xl font-bold text-gray-800">{insightsData.subscribers} <span className="text-sm font-normal">Subscribers</span></p>
      </div>

    </div>
  </div>
)}

      {/* Activity Section */}
      <div className="bg-white p-6 rounded-2xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Activity</h3>
          <div className="relative" ref={activityDropdownRef}>
            <button
              onClick={() => setIsActivityDropdownOpen(prev => !prev)}
              className="bg-gray-100 px-4 py-2 rounded-full shadow-sm text-gray-700 hover:bg-gray-200 transition"
            >
              {selectedActivityPeriod} ▼
            </button>
            {isActivityDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white shadow-md rounded-md z-10">
                {['Last 7 days', 'Last 30 days', 'Lifetime'].map(period => (
                  <a
                    key={period}
                    href="#"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={(e) => { e.preventDefault(); handleActivityPeriodSelect(period); }}
                  >
                    {period}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveActivityTab('viewsClicks')}
            className={`py-2 px-4 font-semibold transition-all duration-300 ${activeActivityTab === 'viewsClicks' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Views and clicks
          </button>
          <button
            onClick={() => setActiveActivityTab('clickRate')}
            className={`py-2 px-4 font-semibold transition-all duration-300 ${activeActivityTab === 'clickRate' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Click rate
          </button>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-48 bg-white rounded-2xl shadow-lg">
            <p className="text-gray-500 font-medium">Loading chart data...</p>
          </div>
        ) : (
          activeActivityTab === 'viewsClicks' ? (
            <div className="mt-4">
              <span className="text-sm font-normal text-gray-800">Views: <span className="font-bold">{insightsData.totalViews}</span></span>
              <span className="text-sm font-normal text-gray-800 ml-4">Clicks: <span className="font-bold">{insightsData.totalClicks}</span></span>
              <BarChart data={dailyActivity} maxViews={maxViews} />
            </div>
          ) : (
            <div className="mt-4">
              <span className="text-sm font-normal text-gray-800">Click rate: <span className="font-bold">{clickRate}%</span></span>
              <ClickRateChart data={dailyClickRateData} />
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default App;
