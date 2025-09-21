'use client';

import { useState, useEffect } from 'react';

export default function ResponsiveTest() {
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [deviceType, setDeviceType] = useState('');

  useEffect(() => {
    const updateScreenSize = () => {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight
      });

      const width = window.innerWidth;
      if (width < 768) {
        setDeviceType('Mobile');
      } else if (width >= 768 && width < 1024) {
        setDeviceType('Tablet');
      } else if (width >= 1024 && width < 1536) {
        setDeviceType('Desktop');
      } else {
        setDeviceType('Ultra-wide');
      }
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 bg-black/80 backdrop-blur-sm border border-cyan-400/30 rounded-lg p-3 text-xs text-cyan-300 font-mono">
      <div>Screen: {screenSize.width} × {screenSize.height}</div>
      <div>Device: {deviceType}</div>
      <div className="text-gray-400 mt-1">
        {screenSize.width < 768 ? '📱' : screenSize.width < 1024 ? '📱' : '💻'}
      </div>
    </div>
  );
}
