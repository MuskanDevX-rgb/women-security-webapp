import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, MapPin, Phone, Mic, Shield, Users, Video, Clock, Navigation, Settings, Bell, MicOff } from 'lucide-react';

const WomenSafetyApp = () => {
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [location, setLocation] = useState(null);
  const [isListening, setIsListening] = useState(true); // Auto ON by default
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState([
    { id: 1, name: 'Mom', phone: '+91 9770318785', notified: false },
    { id: 2, name: 'Dad', phone: '+91 9770318785', notified: false },
    { id: 3, name: 'Police', phone: '100', notified: false }
  ]);
  const [nearbyPoliceStations, setNearbyPoliceStations] = useState([
    { id: 1, name: 'City Police Station', distance: '0.8 km', phone: '100', alerted: false },
    { id: 2, name: 'Women Police Station', distance: '1.2 km', phone: '1091', alerted: false }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [safetyTimer, setSafetyTimer] = useState(null);
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [notifications, setNotifications] = useState([]);
  const sosTimerRef = useRef(null);
  const voiceListenerRef = useRef(null);

  // Simulate getting location with continuous updates
  useEffect(() => {
    const updateLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: new Date().toLocaleTimeString()
            });
          },
          (error) => {
            setLocation({
              lat: 26.2183,
              lng: 78.1828,
              accuracy: 20,
              timestamp: new Date().toLocaleTimeString()
            });
          }
        );
      }
    };

    updateLocation();
    const locationInterval = setInterval(updateLocation, 5000); // Update every 5 seconds

    return () => clearInterval(locationInterval);
  }, []);

  // Voice Detection Simulation - "Help me" trigger
  useEffect(() => {
    if (isListening && !isSOSActive) {
      // Simulate voice recognition listening
      voiceListenerRef.current = setInterval(() => {
        // Random chance to simulate "Help me" detection for demo
        // In real app, this would use Google ML Kit Speech Recognition
        const randomDetection = Math.random();
        
        // You can uncomment this to test auto-trigger
        // if (randomDetection > 0.98) {
        //   triggerVoiceActivation();
        // }
      }, 1000);

      return () => {
        if (voiceListenerRef.current) {
          clearInterval(voiceListenerRef.current);
        }
      };
    }
  }, [isListening, isSOSActive]);

  const triggerVoiceActivation = () => {
    setVoiceDetected(true);
    addNotification('🎤 "Help me" detected! Activating SOS...');
    
    setTimeout(() => {
      activateSOS(true); // true indicates voice-triggered
    }, 500);
  };

  const addNotification = (message) => {
    setNotifications(prev => [...prev, {
      id: Date.now(),
      message,
      time: new Date().toLocaleTimeString()
    }]);
  };

  const activateSOS = (voiceTriggered = false) => {
    setIsSOSActive(true);
    setIsRecording(true);
    
    const triggerSource = voiceTriggered ? '🎤 Voice Command' : '🔴 Manual Button';
    
    // Notify all emergency contacts
    const updatedContacts = emergencyContacts.map(contact => ({
      ...contact,
      notified: true
    }));
    setEmergencyContacts(updatedContacts);
    
    // Alert all nearby police stations
    const updatedPolice = nearbyPoliceStations.map(station => ({
      ...station,
      alerted: true
    }));
    setNearbyPoliceStations(updatedPolice);
    
    // Add notifications
    addNotification(`🚨 SOS ACTIVATED via ${triggerSource}`);
    addNotification(`📍 Location shared: ${location?.lat.toFixed(4)}, ${location?.lng.toFixed(4)}`);
    addNotification(`✅ Mom notified - Location sent via SMS`);
    addNotification(`✅ Dad notified - Location sent via SMS`);
    addNotification(`🚔 City Police Station alerted (0.8 km)`);
    addNotification(`🚔 Women Police Station alerted (1.2 km)`);
    addNotification(`🎥 Audio/Video recording started`);
    addNotification(`📡 Live tracking enabled - Updates every 5 sec`);
    
    // Show comprehensive alert
    alert(
      `🚨 EMERGENCY SOS ACTIVATED!\n\n` +
      `Triggered by: ${voiceTriggered ? 'Voice Command "Help me"' : 'SOS Button'}\n\n` +
      `✅ PARENTS NOTIFIED:\n` +
      `   • Mom: ${emergencyContacts[0].phone}\n` +
      `   • Dad: ${emergencyContacts[1].phone}\n\n` +
      `📍 LOCATION SHARED:\n` +
      `   Lat: ${location?.lat.toFixed(4)}, Lng: ${location?.lng.toFixed(4)}\n` +
      `   Gwalior, Madhya Pradesh\n\n` +
      `🚔 POLICE STATIONS ALERTED:\n` +
      `   • City Police Station (0.8 km)\n` +
      `   • Women Police Station (1.2 km)\n\n` +
      `🎥 Recording: ACTIVE\n` +
      `📡 Live Tracking: ACTIVE`
    );
  };

  const deactivateSOS = () => {
    setIsSOSActive(false);
    setIsRecording(false);
    setVoiceDetected(false);
    
    // Reset notification status
    const resetContacts = emergencyContacts.map(contact => ({
      ...contact,
      notified: false
    }));
    setEmergencyContacts(resetContacts);
    
    const resetPolice = nearbyPoliceStations.map(station => ({
      ...station,
      alerted: false
    }));
    setNearbyPoliceStations(resetPolice);
    
    addNotification('✓ SOS Deactivated - All safe');
    
    if (sosTimerRef.current) {
      clearTimeout(sosTimerRef.current);
    }
  };

  const startSafetyTimer = () => {
    setSafetyTimer({
      duration: timerMinutes,
      remaining: timerMinutes * 60,
      startTime: Date.now()
    });
    addNotification(`⏱️ Safety timer started: ${timerMinutes} minutes`);
  };

  const stopSafetyTimer = () => {
    setSafetyTimer(null);
    addNotification('✓ Safety timer stopped');
  };

  // Countdown timer
  useEffect(() => {
    if (safetyTimer && safetyTimer.remaining > 0) {
      const interval = setInterval(() => {
        setSafetyTimer(prev => ({
          ...prev,
          remaining: prev.remaining - 1
        }));
      }, 1000);
      return () => clearInterval(interval);
    } else if (safetyTimer && safetyTimer.remaining === 0) {
      addNotification('⚠️ Safety Timer Expired! Emergency contacts notified.');
      activateSOS(false);
      setSafetyTimer(null);
    }
  }, [safetyTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Demo button to test voice activation
  const simulateVoiceCommand = () => {
    addNotification('🎤 Simulating "Help me" voice command...');
    setTimeout(() => {
      triggerVoiceActivation();
    }, 1000);
  };

  // Home Screen
  const HomeScreen = () => (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      {/* Header */}
      <div className="w-full max-w-md mx-auto mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-pink-600" />
            <h1 className="text-2xl font-bold text-gray-800">Google SOS</h1>
          </div>
          <button 
            onClick={() => setCurrentScreen('settings')}
            className="p-2 hover:bg-white rounded-full transition-colors"
          >
            <Settings className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <p className="text-sm text-gray-600">Your safety companion, always listening</p>
      </div>

      {/* Voice Activation Status */}
      <div className="w-full max-w-md mx-auto mb-4">
        <div className={`p-4 rounded-lg border-2 flex items-center gap-3 ${
          isListening 
            ? 'bg-green-50 border-green-300' 
            : 'bg-gray-50 border-gray-300'
        }`}>
          {isListening ? (
            <Mic className="w-6 h-6 text-green-600 animate-pulse" />
          ) : (
            <MicOff className="w-6 h-6 text-gray-400" />
          )}
          <div className="flex-1">
            <p className={`font-semibold ${isListening ? 'text-green-800' : 'text-gray-600'}`}>
              Voice Activation: {isListening ? 'LISTENING' : 'OFF'}
            </p>
            <p className={`text-xs ${isListening ? 'text-green-600' : 'text-gray-500'}`}>
              {isListening ? 'Say "Help me" to trigger SOS automatically' : 'Enable to use voice commands'}
            </p>
          </div>
          <button
            onClick={() => setIsListening(!isListening)}
            className={`px-4 py-2 rounded-lg font-medium text-sm ${
              isListening 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-300 text-gray-700'
            }`}
          >
            {isListening ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Voice Command Test Button */}
      {isListening && !isSOSActive && (
        <div className="w-full max-w-md mx-auto mb-4">
          <button
            onClick={simulateVoiceCommand}
            className="w-full p-3 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
          >
            <Mic className="w-5 h-5" />
            Test Voice Command "Help me"
          </button>
        </div>
      )}

      {/* Safety Timer */}
      {safetyTimer && (
        <div className="w-full max-w-md mx-auto mb-4 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-800">Safety Timer Active</span>
            </div>
            <button 
              onClick={stopSafetyTimer}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Stop
            </button>
          </div>
          <p className="text-2xl font-bold text-blue-700">{formatTime(safetyTimer.remaining)}</p>
        </div>
      )}

      {/* Main SOS Button */}
      <div className="flex-1 flex items-center justify-center mb-6">
        <button
          onClick={isSOSActive ? deactivateSOS : () => activateSOS(false)}
          className={`w-64 h-64 rounded-full shadow-2xl transform transition-all duration-300 ${
            isSOSActive 
              ? 'bg-red-600 animate-pulse scale-105' 
              : 'bg-gradient-to-br from-pink-500 to-red-500 hover:scale-105'
          }`}
        >
          <div className="flex flex-col items-center justify-center">
            <AlertCircle className="w-24 h-24 text-white mb-4" />
            <span className="text-white text-3xl font-bold">
              {isSOSActive ? 'ACTIVE' : 'SOS'}
            </span>
            <span className="text-white text-sm mt-2">
              {isSOSActive ? 'Tap to Stop' : 'Tap for Help'}
            </span>
          </div>
        </button>
      </div>

      {/* Status Messages */}
      {isSOSActive && (
        <div className="w-full max-w-md mx-auto mb-6 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="font-bold text-red-800">EMERGENCY MODE ACTIVE</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-red-600">✓</span>
              <span className="text-red-700">Parents notified with live location</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-600">✓</span>
              <span className="text-red-700">Police stations alerted (nearest 2)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-600">✓</span>
              <span className="text-red-700">Audio/Video recording: ACTIVE</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-600">✓</span>
              <span className="text-red-700">Live tracking: Updating every 5s</span>
            </div>
          </div>
        </div>
      )}

      {/* Location Display */}
      {location && (
        <div className="w-full max-w-md mx-auto mb-6 p-4 bg-white rounded-lg shadow-md">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className={`w-5 h-5 ${isSOSActive ? 'text-red-600 animate-pulse' : 'text-pink-600'}`} />
            <span className="font-semibold text-gray-800">
              {isSOSActive ? 'Live Location (Sharing)' : 'Current Location'}
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Gwalior, Madhya Pradesh, India</p>
          <p className="text-xs text-gray-400 mt-1">
            Accuracy: {location.accuracy}m • Updated: {location.timestamp}
          </p>
        </div>
      )}

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div className="w-full max-w-md mx-auto mb-6">
          <div className="bg-white rounded-lg shadow-md p-4 max-h-48 overflow-y-auto">
            <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Activity Log
            </h3>
            <div className="space-y-2">
              {notifications.slice(-5).reverse().map(notif => (
                <div key={notif.id} className="text-xs text-gray-600 border-l-2 border-pink-300 pl-2">
                  <span className="font-medium">{notif.time}</span> - {notif.message}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="w-full max-w-md mx-auto grid grid-cols-2 gap-4">
        <button
          onClick={() => setCurrentScreen('contacts')}
          className="p-4 bg-white rounded-lg shadow-md hover:bg-gray-50 flex flex-col items-center gap-2 transition-all"
        >
          <Users className="w-6 h-6 text-gray-700" />
          <span className="text-sm font-medium text-gray-700">Contacts</span>
          {isSOSActive && (
            <span className="text-xs text-green-600 font-semibold">✓ Notified</span>
          )}
        </button>

        <button
          onClick={() => setCurrentScreen('police')}
          className="p-4 bg-white rounded-lg shadow-md hover:bg-gray-50 flex flex-col items-center gap-2 transition-all"
        >
          <Shield className="w-6 h-6 text-gray-700" />
          <span className="text-sm font-medium text-gray-700">Police</span>
          {isSOSActive && (
            <span className="text-xs text-green-600 font-semibold">✓ Alerted</span>
          )}
        </button>

        <button
          onClick={() => setCurrentScreen('timer')}
          className="p-4 bg-white rounded-lg shadow-md hover:bg-gray-50 flex flex-col items-center gap-2 transition-all"
        >
          <Clock className="w-6 h-6 text-gray-700" />
          <span className="text-sm font-medium text-gray-700">Timer</span>
        </button>

        <button
          onClick={() => setCurrentScreen('notifications')}
          className="p-4 bg-white rounded-lg shadow-md hover:bg-gray-50 flex flex-col items-center gap-2 transition-all relative"
        >
          <Bell className="w-6 h-6 text-gray-700" />
          <span className="text-sm font-medium text-gray-700">Alerts</span>
          {notifications.length > 0 && (
            <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {notifications.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  // Emergency Contacts Screen with notification status
  const ContactsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="mb-6 text-pink-600 font-medium flex items-center gap-2"
        >
          ← Back to Home
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Emergency Contacts</h2>
        <p className="text-sm text-gray-600 mb-6">
          {isSOSActive ? '✓ All contacts have been notified with your location' : 'These contacts will be notified when SOS is triggered'}
        </p>
        
        <div className="space-y-4">
          {emergencyContacts.map(contact => (
            <div key={contact.id} className={`p-4 rounded-lg shadow-md ${
              contact.notified ? 'bg-green-50 border-2 border-green-300' : 'bg-white'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    contact.notified ? 'bg-green-200' : 'bg-pink-100'
                  }`}>
                    <Users className={`w-6 h-6 ${contact.notified ? 'text-green-700' : 'text-pink-600'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{contact.name}</p>
                    <p className="text-sm text-gray-600">{contact.phone}</p>
                    {contact.notified && (
                      <p className="text-xs text-green-600 font-medium mt-1">✓ Location shared via SMS</p>
                    )}
                  </div>
                </div>
                <button className="p-2 text-pink-600 hover:bg-pink-50 rounded-full">
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <button className="w-full mt-6 p-4 bg-pink-500 text-white rounded-lg font-semibold hover:bg-pink-600 transition-colors">
          + Add New Contact
        </button>
      </div>
    </div>
  );

  // Police Stations Screen with alert status
  const PoliceScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="mb-6 text-pink-600 font-medium flex items-center gap-2"
        >
          ← Back to Home
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Nearby Police Stations</h2>
        <p className="text-sm text-gray-600 mb-6">
          {isSOSActive ? '✓ All stations have been alerted' : 'These stations will be notified when SOS is triggered'}
        </p>
        
        <div className="space-y-4">
          {nearbyPoliceStations.map(station => (
            <div key={station.id} className={`p-4 rounded-lg shadow-md ${
              station.alerted ? 'bg-blue-50 border-2 border-blue-300' : 'bg-white'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    station.alerted ? 'bg-blue-200' : 'bg-blue-100'
                  }`}>
                    <Shield className={`w-6 h-6 ${station.alerted ? 'text-blue-700' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{station.name}</p>
                    <p className="text-sm text-gray-600 mt-1">{station.distance} away</p>
                    <p className="text-sm text-blue-600 font-medium mt-1">{station.phone}</p>
                    {station.alerted && (
                      <p className="text-xs text-blue-600 font-medium mt-1">✓ Emergency alert sent</p>
                    )}
                  </div>
                </div>
                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-full">
                  <Navigation className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Notifications Screen
  const NotificationsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="mb-6 text-pink-600 font-medium flex items-center gap-2"
        >
          ← Back to Home
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Activity Log</h2>
        
        {notifications.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No activity yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.reverse().map(notif => (
              <div key={notif.id} className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-start gap-3">
                  <Bell className="w-5 h-5 text-pink-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{notif.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Safety Timer Screen
  const TimerScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="mb-6 text-pink-600 font-medium flex items-center gap-2"
        >
          ← Back to Home
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Safety Timer</h2>
        <p className="text-gray-600 mb-6">Set a timer for your journey. If you don't check in, your emergency contacts will be notified.</p>
        
        {!safetyTimer ? (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <label className="block text-gray-700 font-medium mb-3">Timer Duration (minutes)</label>
            <input 
              type="number" 
              value={timerMinutes}
              onChange={(e) => setTimerMinutes(Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-300 rounded-lg mb-4"
              min="1"
              max="180"
            />
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[15, 30, 60].map(mins => (
                <button
                  key={mins}
                  onClick={() => setTimerMinutes(mins)}
                  className="p-2 bg-pink-100 text-pink-700 rounded-lg hover:bg-pink-200 transition-colors text-sm font-medium"
                >
                  {mins} min
                </button>
              ))}
            </div>
            
            <button 
              onClick={startSafetyTimer}
              className="w-full p-4 bg-pink-500 text-white rounded-lg font-semibold hover:bg-pink-600 transition-colors"
            >
              Start Timer
            </button>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <Clock className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <p className="text-4xl font-bold text-blue-700 mb-2">{formatTime(safetyTimer.remaining)}</p>
            <p className="text-gray-600 mb-6">Time Remaining</p>
            <button 
              onClick={stopSafetyTimer}
              className="w-full p-4 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
            >
              I'm Safe - Stop Timer
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Settings Screen
  const SettingsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="mb-6 text-pink-600 font-medium flex items-center gap-2"
        >
          ← Back to Home
        </button>
        
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
        
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-3">Features</h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Voice Activation</span>
                <input type="checkbox" checked={isListening} onChange={() => setIsListening(!isListening)} className="w-5 h-5" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Auto Recording</span>
                <input type="checkbox" defaultChecked className="w-5 h-5" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-gray-700">Location Tracking</span>
                <input type="checkbox" defaultChecked className="w-5 h-5" />
              </label>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-3">Google Services</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>✓ Google Maps API - Location Services</p>
              <p>✓ Firebase - Real-time Database</p>
              <p>✓ ML Kit - Voice Detection</p>
              <p>✓ Cloud Messaging - Notifications</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render current screen
  return (
    <div className="font-sans">
      {currentScreen === 'home' && <HomeScreen />}
      {currentScreen === 'contacts' && <ContactsScreen />}
      {currentScreen === 'police' && <PoliceScreen />}
      {currentScreen === 'timer' && <TimerScreen />}
      {currentScreen === 'settings' && <SettingsScreen />}
      {currentScreen === 'notifications' && <NotificationsScreen />}
    </div>
  );
};

export default WomenSafetyApp;