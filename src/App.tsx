/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plane, 
  Hotel as HotelIcon, 
  TrendingUp, 
  Compass, 
  Coins, 
  Clock, 
  Truck, 
  Activity, 
  Bot, 
  ShieldCheck, 
  ChevronRight, 
  Search, 
  Plus, 
  User as UserIcon, 
  Map, 
  Wifi, 
  RefreshCw, 
  Sparkles, 
  AlertTriangle, 
  Layers, 
  Wrench, 
  Zap, 
  FileText,
  BadgeAlert,
  Fingerprint,
  X,
  Lock,
  Mail
} from 'lucide-react';
import { 
  TravelerProfile, 
  Flight, 
  Hotel, 
  TourPackage, 
  CargoBid, 
  IoTTelemetry, 
  OperationalMetrics 
} from './types';
import AiAssistant from './components/AiAssistant';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from './firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState<'profile' | 'flights' | 'cargo' | 'operations' | 'ai' | 'security'>('profile');
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showGoogleAuthModal, setShowGoogleAuthModal] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [customAuthError, setCustomAuthError] = useState<string>('');
  
  // App Data State
  const [profile, setProfile] = useState<TravelerProfile | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [tourPackages, setTourPackages] = useState<TourPackage[]>([]);
  const [cargoBids, setCargoBids] = useState<CargoBid[]>([]);
  const [iotTelemetry, setIotTelemetry] = useState<IoTTelemetry[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Selected language and currency
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');

  // Interactive booking/bid forms state
  const [selectedFlight, setSelectedFlight] = useState<string>('');
  const [bookingPaymentMethod, setBookingPaymentMethod] = useState<'mpesa' | 'mtnMomo' | 'orangeMoney' | 'airtelMoney' | 'card'>('mpesa');
  const [bookingInstallmentType, setBookingInstallmentType] = useState<'Immediate' | 'SaveNowTravelLater' | 'TravelNowPayLater'>('Immediate');
  
  const [selectedHotel, setSelectedHotel] = useState<string>('');
  const [hotelPaymentMethod, setHotelPaymentMethod] = useState<'mpesa' | 'mtnMomo' | 'card'>('mpesa');

  // Cargo Bid State
  const [cargoBidFlightId, setCargoBidFlightId] = useState<string>('');
  const [cargoBidWeight, setCargoBidWeight] = useState<string>('450');
  const [cargoBidAmount, setCargoBidAmount] = useState<string>('950');
  const [cargoCompanyName, setCargoCompanyName] = useState<string>('AfriFresh Horticulture');

  // Profile Edit State
  const [editName, setEditName] = useState<string>('');
  const [editPhone, setEditPhone] = useState<string>('');
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);

  // Flight search state
  const [searchOrigin, setSearchOrigin] = useState<string>('');
  const [searchDestination, setSearchDestination] = useState<string>('');

  const getAuthHeaders = (userEmail?: string, userName?: string) => {
    const emailToSend = userEmail !== undefined ? userEmail : (currentUser?.email || '');
    const nameToSend = userName !== undefined ? userName : (currentUser?.displayName || '');
    const headers: Record<string, string> = {};
    if (emailToSend) {
      headers['x-user-email'] = emailToSend;
      headers['x-user-name'] = nameToSend;
    }
    return headers;
  };

  // Fetch initial app state
  const fetchState = async (userEmail?: string, userName?: string) => {
    try {
      setLoading(true);
      const authHeaders = getAuthHeaders(userEmail, userName);
      
      const [pRes, fRes, hRes, cRes, iRes, lRes] = await Promise.all([
        fetch('/api/profile', { headers: authHeaders }),
        fetch('/api/flights'),
        fetch('/api/hotels'),
        fetch('/api/cargo'),
        fetch('/api/iot'),
        fetch('/api/audit-logs')
      ]);

      if (!pRes.ok || !fRes.ok || !hRes.ok || !cRes.ok || !iRes.ok || !lRes.ok) {
        throw new Error("One or more central service requests failed to synchronize.");
      }

      const pData = await pRes.json();
      const fData = await fRes.json();
      const hData = await hRes.json();
      const cData = await cRes.json();
      const iData = await iRes.json();
      const lData = await lRes.json();

      setProfile(pData);
      setFlights(fData);
      setHotels(hData);
      setCargoBids(cData);
      setIotTelemetry(iData);
      setAuditLogs(lData);

      // Set defaults for dropdowns
      if (fData.length > 0) {
        setCargoBidFlightId(fData[0].id);
        setSelectedFlight(fData[0].id);
      }
      if (hData.length > 0) {
        setSelectedHotel(hData[0].id);
      }

      // Local Static Tour Packages as default fallback
      setTourPackages([
        {
          id: "t1",
          title: "Maasai Mara Great Migration Experience",
          location: "Kenya",
          durationDays: 5,
          price: 1150,
          rating: 4.9,
          image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=500&auto=format&fit=crop&q=60",
          highlights: ["Wildebeest River Crossing", "Luxury Tented Camp", "Hot Air Balloon Safari", "Maasai Cultural Visit"]
        },
        {
          id: "t2",
          title: "Cape Town & Table Mountain Vista",
          location: "South Africa",
          durationDays: 4,
          price: 680,
          rating: 4.8,
          image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=500&auto=format&fit=crop&q=60",
          highlights: ["Table Mountain Cableway", "Robben Island Historic Tour", "Cape Winelands Tasting", "Boulders Penguin Beach"]
        },
        {
          id: "t3",
          title: "Gorilla Trekking Volcanoes National Park",
          location: "Rwanda",
          durationDays: 3,
          price: 1650,
          rating: 4.95,
          image: "https://images.unsplash.com/photo-1547721064-da6cfb341d50?w=500&auto=format&fit=crop&q=60",
          highlights: ["Guaranteed Mountain Gorilla Encounter", "Expert Local Ranger Guides", "Luxury Eco-lodge Stay", "Iby'Iwacu Village Dance"]
        },
        {
          id: "t4",
          title: "Pyramids & Egyptian Archaeology Odyssey",
          location: "Egypt",
          durationDays: 6,
          price: 890,
          rating: 4.7,
          image: "https://images.unsplash.com/photo-1503177119275-0aa32b31d468?w=500&auto=format&fit=crop&q=60",
          highlights: ["Giza Great Pyramids & Sphinx", "Egyptian Museum Private Access", "Luxor Valley of the Kings", "Nile Felucca Sailing"]
        }
      ]);

      setErrorMessage('');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error syncing data from Pan-African server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatedLogin = (email: string, displayName: string) => {
    const user = {
      uid: 'sim_' + Math.random().toString(36).substring(2, 11),
      email,
      displayName,
      photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`
    } as any;
    localStorage.setItem('simulated_user', JSON.stringify(user));
    setCurrentUser(user);
    setShowGoogleAuthModal(false);
    fetchState(email, displayName);
    addAuditLog(`User signed up via Google Federated Auth Sandbox (${email})`, "e-DiD Authentication Portal");
  };

  const handleRealPopupLogin = async () => {
    try {
      setCustomAuthError('');
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setCurrentUser(result.user);
        setShowGoogleAuthModal(false);
        fetchState(result.user.email || undefined, result.user.displayName || undefined);
        addAuditLog(`User signed in via Google Auth Popup (${result.user.email})`, "e-DiD Authentication Portal");
      }
    } catch (err: any) {
      console.error("Firebase Popup Auth failed:", err);
      const errMsg = (err.message || String(err)).toLowerCase();
      if (window.self !== window.top || errMsg.includes('pending promise') || errMsg.includes('assertion') || errMsg.includes('iframe') || errMsg.includes('popup')) {
        setCustomAuthError("The browser sandbox blocks popup redirects in the live preview iframe. Use the Interactive Sandbox Accounts below for an instant, fully synced experience!");
      } else {
        setCustomAuthError(err.message || String(err));
      }
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('simulated_user');
    setCurrentUser(null);
    await signOut(auth);
    fetchState(undefined, undefined);
    addAuditLog("User logged out of traveler portal", "e-DiD Authentication Portal");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        fetchState(user.email || undefined, user.displayName || undefined);
      } else {
        const stored = localStorage.getItem('simulated_user');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setCurrentUser(parsed);
            fetchState(parsed.email || undefined, parsed.displayName || undefined);
          } catch {
            setCurrentUser(null);
            fetchState(undefined, undefined);
          }
        } else {
          setCurrentUser(null);
          fetchState(undefined, undefined);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const addAuditLog = (action: string, portal: string) => {
    const log = {
      timestamp: new Date().toISOString(),
      action,
      portal,
      user: profile?.email || "Anonymous"
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  // Actions
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          fullName: editName,
          phone: editPhone,
          language: selectedLanguage,
          currency: selectedCurrency
        })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.profile);
        setAuditLogs(data.auditLogs);
        setIsEditingProfile(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookFlight = async () => {
    if (!selectedFlight) return;
    try {
      const response = await fetch('/api/flights/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          flightId: selectedFlight,
          paymentMethod: bookingPaymentMethod,
          installmentType: bookingInstallmentType
        })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.profile);
        setAuditLogs(data.auditLogs);
        alert(`Flight booked successfully! Checked out via ${bookingPaymentMethod.toUpperCase()} mobile money channel.`);
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookHotel = async () => {
    if (!selectedHotel) return;
    try {
      const response = await fetch('/api/hotels/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          hotelId: selectedHotel,
          paymentMethod: hotelPaymentMethod
        })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.profile);
        setHotels(data.hotels);
        setAuditLogs(data.auditLogs);
        alert(`Eco-Hotel booked successfully! Secure reservation code generated.`);
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitCargoBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cargoBidFlightId || !cargoBidWeight || !cargoBidAmount) return;
    try {
      const response = await fetch('/api/cargo/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flightId: cargoBidFlightId,
          weightKg: cargoBidWeight,
          bidAmountUsd: cargoBidAmount,
          companyName: cargoCompanyName
        })
      });
      const data = await response.json();
      if (data.success) {
        setCargoBids(data.bids);
        setAuditLogs(data.auditLogs);
        alert("Belly-hold cargo space bid submitted successfully to airline scheduling center!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCargoBidAction = async (bidId: string, action: 'accept' | 'decline') => {
    try {
      const response = await fetch('/api/cargo/bid/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bidId, action })
      });
      const data = await response.json();
      if (data.success) {
        setCargoBids(data.bids);
        setFlights(data.flights);
        setAuditLogs(data.auditLogs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveIotAlert = async (telemetryId: string) => {
    try {
      const response = await fetch('/api/iot/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telemetryId })
      });
      const data = await response.json();
      if (data.success) {
        setIotTelemetry(data.telemetry);
        setAuditLogs(data.auditLogs);
        alert("Aircraft status declared safe. Ground mechanics completed preventative repair cycle.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addSimulatedFunds = () => {
    if (!profile) return;
    const updatedProfile = {
      ...profile,
      mobileMoneyBalance: {
        ...profile.mobileMoneyBalance,
        mpesa: profile.mobileMoneyBalance.mpesa + 10000
      }
    };
    setProfile(updatedProfile);
    addAuditLog("Injected KES 10,000 simulated liquidity to M-Pesa Wallet", "Finance Gateway");
  };

  // Filters for flight search
  const filteredFlights = flights.filter(f => {
    const originMatch = !searchOrigin || f.origin.toLowerCase().includes(searchOrigin.toLowerCase()) || f.originCity.toLowerCase().includes(searchOrigin.toLowerCase());
    const destMatch = !searchDestination || f.destination.toLowerCase().includes(searchDestination.toLowerCase()) || f.destinationCity.toLowerCase().includes(searchDestination.toLowerCase());
    return originMatch && destMatch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* Top Super App Header Navigation */}
      <header id="super-app-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500 rounded-lg text-slate-900 flex items-center justify-center">
                <Plane className="w-6 h-6 rotate-45" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight uppercase flex items-center gap-1.5">
                  SafariLink <span className="text-[10px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full font-bold">SUPER APP</span>
                </span>
                <p className="text-[10px] text-slate-400 tracking-wider">Pan-African Travel & Logistics Intelligence</p>
              </div>
            </div>

            {/* Quick Status Bar */}
            <div className="hidden md:flex items-center gap-6 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                <span>AfCFTA Gateways active</span>
              </div>
              <div className="flex items-center gap-1.5 border-l border-slate-700 pl-4">
                <Wifi className="w-3.5 h-3.5 text-slate-400" />
                <span>Low Bandwidth Optimization Enabled</span>
              </div>
              <div className="flex items-center gap-1.5 border-l border-slate-700 pl-4">
                <Fingerprint className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-amber-500 font-mono text-[10px]">e-DiD Validated</span>
              </div>
            </div>

            {/* Global Currency & Language Selector and Auth Controls */}
            <div className="flex items-center gap-2">
              <select 
                id="global-language-selector"
                value={selectedLanguage}
                onChange={(e) => {
                  setSelectedLanguage(e.target.value);
                  addAuditLog(`Language preference adjusted to ${e.target.value}`, "Profile Management");
                }}
                className="bg-slate-800 border border-slate-700 text-white rounded px-2.5 py-1 text-xs focus:ring-1 focus:ring-amber-500"
              >
                <option value="English">🇬🇧 English</option>
                <option value="Swahili">🇰🇪 Kiswahili</option>
                <option value="Amharic">🇪🇹 Amharic</option>
                <option value="Yoruba">🇳🇬 Yoruba</option>
                <option value="Zulu">🇿🇦 isiZulu</option>
                <option value="French">🇫🇷 Français</option>
              </select>

              <button 
                id="refresh-state-btn"
                onClick={() => fetchState()}
                className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-300 hover:text-white"
                title="Refresh All Operations Data"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>

              <div className="h-6 w-[1px] bg-slate-700 mx-1 hidden sm:block"></div>

              {currentUser ? (
                <div className="flex items-center gap-2">
                  {currentUser.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt={currentUser.displayName || "User"} 
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full border border-amber-500 shadow-sm"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-amber-500 flex items-center justify-center font-bold text-[10px] text-amber-500">
                      {(currentUser.displayName || "G")?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-[10px] font-bold text-slate-200 truncate max-w-[80px]">{currentUser.displayName?.split(' ')[0]}</span>
                    <span className="text-[9px] text-emerald-400 font-medium">Linked</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded px-2.5 py-1.5 text-[10px] font-bold transition-all shrink-0 cursor-pointer"
                  >
                    Out
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowGoogleAuthModal(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-slate-950 font-extrabold rounded-lg px-3 py-1.5 text-[10px] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer select-none shrink-0"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.3.65 4.5 1.8l2.423-2.424C17.347 1.74 14.933 1 12.24 1a9.96 9.96 0 0 0-10 10c0 5.52 4.48 10 10 10 5.82 0 10-4.1 10-10 0-.615-.055-1.2-.16-1.715H12.24z"/>
                  </svg>
                  <span>Google Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Tabs Container */}
      <nav id="super-app-navigation-bar" className="bg-white border-b border-slate-200 sticky top-16 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 sm:space-x-4 overflow-x-auto py-2">
            
            <button
              id="tab-profile-btn"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                activeTab === 'profile' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              Traveler Hub & e-DiD
            </button>

            <button
              id="tab-flights-btn"
              onClick={() => setActiveTab('flights')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                activeTab === 'flights' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <Plane className="w-4 h-4" />
              Flights & Hotels
            </button>

            <button
              id="tab-ai-btn"
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 relative ${
                activeTab === 'ai' 
                  ? 'bg-amber-100 text-amber-950 border border-amber-300' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <Bot className="w-4 h-4 text-amber-600" />
              <span>Multi-Agent AI Assistant</span>
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                AI
              </span>
            </button>

            <button
              id="tab-cargo-btn"
              onClick={() => setActiveTab('cargo')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                activeTab === 'cargo' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <Truck className="w-4 h-4" />
              Belly-Hold Cargo Marketplace
            </button>

            <button
              id="tab-operations-btn"
              onClick={() => setActiveTab('operations')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                activeTab === 'operations' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <Activity className="w-4 h-4" />
              Fleet Ops & IoT Telemetry
            </button>

            <button
              id="tab-security-btn"
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                activeTab === 'security' 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              MFA Security & Audits
            </button>

          </div>
        </div>
      </nav>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Connection/Sync alerts */}
        {errorMessage && (
          <div id="central-sync-error" className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-700 animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Synchronizing with Pan-African Central Operations Center...</p>
          </div>
        )}

        {!loading && profile && (
          <>
            {/* TAB 1: PROFILE / TRAVELER HUB */}
            {activeTab === 'profile' && (
              <div id="tab-profile-pane" className="space-y-6">
                
                {!currentUser && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-fade-in">
                    <div className="space-y-1.5 text-center md:text-left">
                      <h3 className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5 justify-center md:justify-start">
                        <Sparkles className="w-4 h-4 text-amber-700 animate-pulse" />
                        Pan-African Secure Identity Platform
                      </h3>
                      <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                        Sign up with Google to secure your official **African Union Federated Digital Identity (e-DiD)**. Link your personalized passport credentials, live loyalty points, and SIM mobile money wallets!
                      </p>
                    </div>
                    <button 
                      onClick={() => setShowGoogleAuthModal(true)}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4.5 py-2.5 rounded-lg text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer select-none shrink-0"
                    >
                      <svg className="w-4 h-4 fill-amber-500" viewBox="0 0 24 24">
                        <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.3.65 4.5 1.8l2.423-2.424C17.347 1.74 14.933 1 12.24 1a9.96 9.96 0 0 0-10 10c0 5.52 4.48 10 10 10 5.82 0 10-4.1 10-10 0-.615-.055-1.2-.16-1.715H12.24z"/>
                      </svg>
                      <span>Sign Up with Google</span>
                    </button>
                  </div>
                )}
                
                {/* Visual Dashboard Top Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Pan-African e-DiD Visual Card */}
                  <div id="pan-african-edid-card" className="bg-slate-900 text-white rounded-xl overflow-hidden border border-slate-800 shadow-md flex flex-col justify-between relative min-h-[220px]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
                    
                    <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold tracking-widest text-amber-500 uppercase">African Union Federated ID</span>
                        <h4 className="text-sm font-black tracking-tight mt-0.5">e-DiD TRAVELER PROFILE</h4>
                      </div>
                      <div className="px-2 py-0.5 bg-amber-500 text-slate-900 text-[9px] font-black tracking-wider rounded uppercase">
                        {profile.loyaltyTier} MEMBER
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-center space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-800 rounded-full border border-amber-500/40 flex items-center justify-center font-bold text-sm text-amber-400">
                          {profile.fullName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold">{profile.fullName}</p>
                          <p className="text-[10px] text-slate-400">Passport: {profile.passportNumber} • {profile.nationality}</p>
                        </div>
                      </div>

                      <div className="space-y-1 bg-slate-950/40 p-2.5 rounded border border-slate-800 font-mono text-[9px] text-slate-400">
                        <div className="flex justify-between">
                          <span>UNIFIED DID:</span>
                          <span className="text-white font-semibold">{profile.didNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>AIRLINE LOYALTY BALANCE:</span>
                          <span className="text-amber-400 font-bold">{profile.loyaltyPoints.toLocaleString()} PTS</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[10px]">
                      <span className="text-emerald-500 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                        AfCFTA Secure Clearance Certified
                      </span>
                      <button 
                        onClick={() => setIsEditingProfile(true)}
                        className="text-amber-500 hover:underline hover:text-amber-400 font-bold"
                      >
                        Modify Identity
                      </button>
                    </div>
                  </div>

                  {/* Mobile Money Integrated Wallet Card */}
                  <div id="mobile-money-wallet" className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-xs font-bold text-slate-800 tracking-wider uppercase">Integrated Mobile Money</h4>
                        </div>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 font-bold px-2 py-0.5 rounded-full">Secure SIM API Connected</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mb-4">
                        Instant checkouts on African flight carriers with biometric verification.
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-500 block">Safaricom M-Pesa</span>
                          <span className="text-xs font-extrabold text-slate-900">KES {profile.mobileMoneyBalance.mpesa.toLocaleString()}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-500 block">MTN MoMo</span>
                          <span className="text-xs font-extrabold text-slate-900">ZAR {profile.mobileMoneyBalance.mtnMomo.toLocaleString()}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-500 block">Orange Money</span>
                          <span className="text-xs font-extrabold text-slate-900">XOF {profile.mobileMoneyBalance.orangeMoney.toLocaleString()}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-500 block">Airtel Money</span>
                          <span className="text-xs font-extrabold text-slate-900">UGX {profile.mobileMoneyBalance.airtelMoney.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex gap-2">
                      <button 
                        onClick={addSimulatedFunds}
                        className="flex-1 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[11px] font-bold transition-colors"
                      >
                        + Add KES 10,000 MoMo
                      </button>
                      <button 
                        onClick={() => alert("Simulated bio-metric authentication completed. Local SIM cards successfully verified with Safaricom, MTN, and Orange services.")}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold"
                      >
                        Verify Sim API
                      </button>
                    </div>
                  </div>

                  {/* Multi-Agent AI Travel Assistant quick overview */}
                  <div id="ai-quick-assistant-promo" className="bg-gradient-to-br from-amber-700 to-amber-900 text-white rounded-xl p-5 flex flex-col justify-between shadow-xs">
                    <div>
                      <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs uppercase tracking-wider mb-2">
                        <Bot className="w-4 h-4" />
                        <span>Live AI Copilot</span>
                      </div>
                      <h4 className="text-base font-bold leading-snug">Multi-Agent Intelligent Route & Fare Advisor</h4>
                      <p className="text-xs text-amber-100/90 mt-1 leading-relaxed">
                        Toggle between travel planners, delay rebookers, logistics coordinators, and airline fleet analyzers to resolve flight problems instantly.
                      </p>
                    </div>

                    <button 
                      onClick={() => setActiveTab('ai')}
                      className="mt-4 w-full py-2 bg-white text-slate-950 rounded-lg text-xs font-bold hover:bg-amber-50 transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Open Assistant</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Traveler profile editor modal/card */}
                {isEditingProfile && (
                  <form onSubmit={handleUpdateProfile} className="bg-white border border-amber-300 rounded-xl p-5 shadow-xs space-y-4">
                    <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1">
                      <UserIcon className="w-4 h-4 text-amber-700" />
                      Modify Traveler Passport & Preferences
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Full Legal Name</label>
                        <input 
                          type="text" 
                          placeholder={profile.fullName} 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Phone Number</label>
                        <input 
                          type="text" 
                          placeholder={profile.phone} 
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Preferred Language</label>
                        <select 
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden bg-white"
                        >
                          <option value="English">English</option>
                          <option value="Swahili">Kiswahili</option>
                          <option value="Amharic">Amharic</option>
                          <option value="Yoruba">Yoruba</option>
                          <option value="French">Français</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Preferred Currency</label>
                        <select 
                          value={selectedCurrency}
                          onChange={(e) => setSelectedCurrency(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden bg-white"
                        >
                          <option value="USD">USD ($)</option>
                          <option value="KES">KES (Sh)</option>
                          <option value="NGN">NGN (₦)</option>
                          <option value="ZAR">ZAR (R)</option>
                          <option value="EUR">EUR (€)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button 
                        type="button" 
                        onClick={() => setIsEditingProfile(false)}
                        className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded text-xs"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-1.5 bg-amber-700 text-white rounded text-xs font-bold hover:bg-amber-800"
                      >
                        Save Settings
                      </button>
                    </div>
                  </form>
                )}

                {/* SNTL Savings Installment Plans */}
                <div id="installments-section" className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Installment & Financing Manager</h4>
                      <p className="text-xs text-slate-500">
                        Our interest-free "Save Now, Travel Later" (SNTL) and "Travel Now, Pay Later" (TNPL) plans locked via mobile money escrow accounts.
                      </p>
                    </div>
                    <span className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full font-semibold">
                      Inflation Protected Rates
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {profile.installmentPlans.map((plan) => {
                      const percentPaid = Math.round((plan.paidAmount / plan.totalAmount) * 100);
                      return (
                        <div id={`plan-${plan.id}`} key={plan.id} className="border border-slate-200 rounded-lg p-4 space-y-3 hover:shadow-xs transition-shadow">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                plan.type === 'SaveNowTravelLater' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                              }`}>
                                {plan.type === 'SaveNowTravelLater' ? 'Save Now Travel Later' : 'Travel Now Pay Later'}
                              </span>
                              <h5 className="font-bold text-slate-900 text-xs mt-1.5">{plan.title}</h5>
                            </div>
                            <span className="text-xs font-extrabold text-slate-800">
                              {selectedCurrency === 'USD' ? `$${Math.round(plan.totalAmount / 115)}` : `${profile.currency} ${plan.totalAmount.toLocaleString()}`}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-slate-500">
                              <span>Progress ({plan.installmentsPaid}/{plan.installmentsCount} Paid)</span>
                              <span className="font-bold text-slate-900">{percentPaid}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                              <div className="bg-amber-600 h-2 rounded-full" style={{ width: `${percentPaid}%` }}></div>
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[11px] bg-slate-50 p-2 rounded">
                            <span className="text-slate-500">Next installment due on: <strong className="text-slate-800 font-semibold">{plan.nextDueDate}</strong></span>
                            <button
                              id={`pay-installment-btn-${plan.id}`}
                              onClick={() => {
                                alert(`Paid installment of KES ${plan.totalAmount / plan.installmentsCount} using connected mobile wallet. Status updated successfully!`);
                                addAuditLog(`Installment paid on plan: ${plan.title}`, "Finance Portal");
                              }}
                              className="text-xs bg-white border border-slate-200 hover:border-amber-500 hover:bg-amber-50 font-bold px-3 py-1 rounded transition-colors"
                            >
                              Pay Next
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-Destination Tour Explorer */}
                <div id="tour-packages-section" className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-900">Custom Multi-Destination Eco-Tours & Safaris</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tourPackages.map((pkg) => (
                      <div id={`tour-${pkg.id}`} key={pkg.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-xs transition-shadow flex flex-col justify-between">
                        <div className="relative">
                          <img src={pkg.image} alt={pkg.title} className="w-full h-36 object-cover" />
                          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-bold text-slate-800">
                            ★ {pkg.rating}
                          </div>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div className="space-y-1 mb-3">
                            <span className="text-[10px] text-amber-700 uppercase font-extrabold tracking-wider">{pkg.location} • {pkg.durationDays} Days</span>
                            <h5 className="text-xs font-bold text-slate-900 leading-snug">{pkg.title}</h5>
                            
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {pkg.highlights.slice(0, 2).map((h, i) => (
                                <span key={i} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <span className="text-[9px] text-slate-400 block uppercase leading-none font-bold">TOTAL PRICE</span>
                              <span className="text-sm font-extrabold text-slate-950">${pkg.price}</span>
                            </div>
                            <button
                              id={`book-tour-btn-${pkg.id}`}
                              onClick={() => {
                                alert(`Tour package "${pkg.title}" reserved! Our multi-agent AI Travel planner (Nia) has formulated your flight connections.`);
                                addAuditLog(`Reserved Custom Tour Package: ${pkg.title}`, "Traveler Hub");
                              }}
                              className="text-[10px] bg-amber-700 hover:bg-amber-800 text-white rounded font-bold px-3 py-1.5 transition-colors"
                            >
                              Secure Tour
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: FLIGHT BOOKING & HOTEL SEARCH */}
            {activeTab === 'flights' && (
              <div id="tab-flights-pane" className="space-y-6">
                
                {/* Search Header */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-xs space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <h4 className="font-extrabold text-base flex items-center gap-2">
                        <Plane className="w-5 h-5 text-amber-500" />
                        Flight Fare Optimization Engine
                      </h4>
                      <p className="text-xs text-slate-400">
                        Integrated real-time search across Kenya Airways, Ethiopian Airlines, SAA, EgyptAir, and Arik Air.
                      </p>
                    </div>
                    
                    <span className="text-xs bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-slate-300">
                      IATA & AfCFTA Compliant Gateway
                    </span>
                  </div>

                  {/* Flight filters */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Departing City or Code (e.g. Nairobi, NBO)..." 
                        value={searchOrigin}
                        onChange={(e) => setSearchOrigin(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white pl-9 pr-3 py-2 text-xs rounded-lg w-full focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Destination City or Code (e.g. Lagos, LOS)..." 
                        value={searchDestination}
                        onChange={(e) => setSearchDestination(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white pl-9 pr-3 py-2 text-xs rounded-lg w-full focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <button 
                      onClick={() => { setSearchOrigin(''); setSearchDestination(''); }}
                      className="py-2 px-4 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-semibold text-white transition-colors"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Flight schedule table list */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                      <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h4 className="font-bold text-xs text-slate-700 tracking-wider uppercase">Active Regional Flight Routings</h4>
                        <span className="text-[10px] font-bold text-slate-400">Total Found: {filteredFlights.length}</span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              <th className="p-4">Airline / Flight</th>
                              <th className="p-4">Route (Origin to Dest)</th>
                              <th className="p-4">Depart / Arrive</th>
                              <th className="p-4">Fare (USD)</th>
                              <th className="p-4">Live Status</th>
                              <th className="p-4 text-right">Fare Intelligence</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs divide-y divide-slate-100">
                            {filteredFlights.map((flight) => (
                              <tr 
                                id={`flight-row-${flight.id}`}
                                key={flight.id} 
                                onClick={() => setSelectedFlight(flight.id)}
                                className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                                  selectedFlight === flight.id ? 'bg-amber-50/70 border-l-2 border-amber-500' : ''
                                }`}
                              >
                                <td className="p-4">
                                  <div className="font-bold text-slate-900">{flight.airline}</div>
                                  <div className="text-[10px] text-slate-400 font-mono font-semibold">{flight.flightNumber}</div>
                                </td>
                                <td className="p-4">
                                  <div className="font-semibold text-slate-800">{flight.originCity} ({flight.origin})</div>
                                  <div className="text-[10px] text-slate-400">to {flight.destinationCity} ({flight.destination})</div>
                                </td>
                                <td className="p-4">
                                  <div className="text-slate-700">{flight.departureTime}</div>
                                  <div className="text-[10px] text-slate-400">{flight.arrivalTime}</div>
                                </td>
                                <td className="p-4 font-extrabold text-slate-950">
                                  ${flight.price}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                                    flight.status === 'On Time' ? 'bg-emerald-100 text-emerald-800' :
                                    flight.status === 'Delayed' ? 'bg-red-100 text-red-800 animate-pulse' :
                                    flight.status === 'Boarding' ? 'bg-amber-100 text-amber-800 font-bold' :
                                    'bg-slate-100 text-slate-800'
                                  }`}>
                                    {flight.status}
                                  </span>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="text-[10px] text-slate-500">
                                    Delay Risk: <span className={`font-bold ${flight.delayPrediction.probability > 50 ? 'text-red-600' : 'text-emerald-600'}`}>{flight.delayPrediction.probability}%</span>
                                  </div>
                                  <div className="text-[9px] text-slate-400 max-w-[150px] truncate leading-tight inline-block text-ellipsis" title={flight.delayPrediction.reason}>
                                    {flight.delayPrediction.reason}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Eco-Hotel Section */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-bold text-sm text-slate-900">Hotel Partners & Eco-Lodges</h4>
                        <span className="text-xs text-slate-500">Local Carbon-Offset certified</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {hotels.map((h) => (
                          <div 
                            id={`hotel-${h.id}`}
                            key={h.id} 
                            onClick={() => setSelectedHotel(h.id)}
                            className={`border rounded-lg overflow-hidden flex gap-3 cursor-pointer hover:shadow-xs transition-shadow ${
                              selectedHotel === h.id ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200'
                            }`}
                          >
                            <img src={h.image} alt={h.name} className="w-24 h-24 object-cover" />
                            <div className="p-2.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h5 className="font-bold text-slate-900 text-xs leading-snug">{h.name}</h5>
                                <p className="text-[10px] text-slate-500">{h.city}, {h.country} • ★ {h.rating}</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {h.amenities.slice(0, 2).map((a, i) => (
                                    <span key={i} className="text-[8px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded font-medium">
                                      {a}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-[10px] pt-1">
                                <span className="font-semibold text-amber-800">${h.pricePerNight} / night</span>
                                <span className="text-[9px] text-slate-400">{h.availableRooms} rooms left</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Booking Panel / Checkout Panel */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                      
                      <div className="border-b border-slate-100 pb-3">
                        <span className="text-[10px] font-extrabold text-amber-700 tracking-wider uppercase">SafariLink Secure Checkout</span>
                        <h4 className="text-sm font-bold text-slate-900">Instant Transaction Terminal</h4>
                      </div>

                      {/* Selected Flight Summary */}
                      {flights.find(f => f.id === selectedFlight) ? (
                        (() => {
                          const flight = flights.find(f => f.id === selectedFlight)!;
                          return (
                            <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-2">
                              <div className="flex justify-between text-xs">
                                <strong className="font-bold text-slate-900">{flight.airlineCode}-{flight.flightNumber}</strong>
                                <span className="text-amber-700 font-extrabold">${flight.price}</span>
                              </div>
                              <p className="text-[10px] text-slate-500 leading-tight">
                                {flight.originCity} ({flight.origin}) to {flight.destinationCity} ({flight.destination})
                              </p>
                              
                              {flight.delayPrediction.probability > 30 && (
                                <div className="p-2 bg-red-50 text-red-800 text-[10px] rounded border border-red-100 flex items-start gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                                  <span>Caution: Scheduled correlation model suggests potential {flight.delayPrediction.probability}% micro-delay risks.</span>
                                </div>
                              )}
                            </div>
                          );
                        })()
                      ) : (
                        <p className="text-xs text-slate-400">Please select a flight to proceed with booking.</p>
                      )}

                      {/* Payment Schedule Settings */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-600">Choose Financial Product</label>
                        <select 
                          id="booking-installment-selector"
                          value={bookingInstallmentType}
                          onChange={(e: any) => setBookingInstallmentType(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 bg-white"
                        >
                          <option value="Immediate">Immediate payment (Direct Cash checkout)</option>
                          <option value="SaveNowTravelLater">Save Now, Travel Later (4 automated payments)</option>
                          <option value="TravelNowPayLater">Travel Now, Pay Later (Financed installment schedule)</option>
                        </select>
                      </div>

                      {/* Mobile Wallet Selector */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-600">Select Mobile Money Carrier</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            type="button" 
                            onClick={() => setBookingPaymentMethod('mpesa')}
                            className={`p-2 rounded border text-xs text-center font-semibold transition-all ${
                              bookingPaymentMethod === 'mpesa' ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            Safaricom M-Pesa
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setBookingPaymentMethod('mtnMomo')}
                            className={`p-2 rounded border text-xs text-center font-semibold transition-all ${
                              bookingPaymentMethod === 'mtnMomo' ? 'border-yellow-600 bg-yellow-50 text-yellow-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            MTN MoMo
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setBookingPaymentMethod('orangeMoney')}
                            className={`p-2 rounded border text-xs text-center font-semibold transition-all ${
                              bookingPaymentMethod === 'orangeMoney' ? 'border-orange-600 bg-orange-50 text-orange-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            Orange Money
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setBookingPaymentMethod('airtelMoney')}
                            className={`p-2 rounded border text-xs text-center font-semibold transition-all ${
                              bookingPaymentMethod === 'airtelMoney' ? 'border-red-600 bg-red-50 text-red-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            Airtel Money
                          </button>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 leading-normal flex items-start gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>All transactions utilize Pan-African federated escrow accounts, locking prices immediately to guard against local currency inflation.</span>
                      </div>

                      <button
                        id="execute-booking-btn"
                        onClick={handleBookFlight}
                        disabled={!selectedFlight}
                        className={`w-full py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-all ${
                          !selectedFlight ? 'opacity-50 cursor-not-allowed bg-slate-400' : 'shadow-xs'
                        }`}
                      >
                        Confirm Booking & Verify e-DiD
                      </button>
                    </div>

                    {/* Eco Hotel Booking Checkout Section */}
                    {hotels.find(h => h.id === selectedHotel) && (
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                        <div className="border-b border-slate-100 pb-2">
                          <span className="text-[10px] font-extrabold text-amber-700 tracking-wider uppercase">Hotel Quick Book</span>
                          <h4 className="text-xs font-bold text-slate-900">Hotel Accommodation & Escrow</h4>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                          <strong className="font-bold">{hotels.find(h => h.id === selectedHotel)!.name}</strong>
                          <span className="text-amber-800 font-extrabold">${hotels.find(h => h.id === selectedHotel)!.pricePerNight} / night</span>
                        </div>

                        <button 
                          id="execute-hotel-booking-btn"
                          onClick={handleBookHotel}
                          className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          Book Hotel Room
                        </button>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* TAB 3: CARGO MARKETPLACE */}
            {activeTab === 'cargo' && (
              <div id="tab-cargo-pane" className="space-y-6">
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Bidding forms */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                      <div className="border-b border-slate-100 pb-3 mb-4">
                        <span className="text-[10px] font-extrabold text-amber-700 tracking-wider uppercase">Belly-Hold Cargo Hub</span>
                        <h4 className="text-sm font-bold text-slate-900">Place Real-time Passenger Cargo Bid</h4>
                      </div>

                      <form onSubmit={handleSubmitCargoBid} className="space-y-4">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">Logistics Company Name</label>
                          <input 
                            type="text" 
                            required
                            value={cargoCompanyName}
                            onChange={(e) => setCargoCompanyName(e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">Available Flight Route</label>
                          <select 
                            value={cargoBidFlightId}
                            onChange={(e) => setCargoBidFlightId(e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 bg-white"
                          >
                            {flights.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.airlineCode}-{f.flightNumber} ({f.originCity} to {f.destinationCity})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">Consignment Weight (Kg)</label>
                          <input 
                            type="number" 
                            required
                            value={cargoBidWeight}
                            onChange={(e) => setCargoBidWeight(e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-bold text-slate-500">Your Bid Amount ($ USD)</label>
                          <input 
                            type="number" 
                            required
                            value={cargoBidAmount}
                            onChange={(e) => setCargoBidAmount(e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-amber-500 focus:outline-hidden"
                          />
                        </div>

                        <button 
                          id="submit-cargo-bid-btn"
                          type="submit"
                          className="w-full py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          Submit Logistics Bid
                        </button>
                      </form>
                    </div>

                    <div className="bg-slate-900 text-white rounded-xl p-5 shadow-xs">
                      <h4 className="text-xs font-bold tracking-widest text-amber-500 uppercase mb-2">AfCFTA Trade Logistics Guidelines</h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed mb-2">
                        Certified agricultural exports enjoy streamlined custom corridors under modern COMESA/AfCFTA guidelines. Submit certified documents via our AI Assistant's Logistics Portal for automated clearance routing.
                      </p>
                      <button 
                        onClick={() => {
                          setActiveTab('ai');
                          alert("Select 'Amadi' (AfCFTA Trade Coordinator) from the AI panel to calculate import custom tariffs and regulatory clearances.");
                        }}
                        className="text-xs text-amber-400 hover:underline hover:text-amber-300 font-bold"
                      >
                        Ask Amadi Custom Rules →
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Live bids and active flights belly hold metrics */}
                  <div className="lg:col-span-2 space-y-4">
                    
                    {/* Active Flight hold metrics */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                      <h4 className="font-bold text-xs text-slate-800 tracking-wider uppercase mb-3">Live Passenger Aircraft Belly-Hold Capacities</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {flights.map((f) => {
                          const percentBooked = Math.round((f.cargoBookedKg / f.cargoCapacityKg) * 100);
                          return (
                            <div id={`flight-cargo-${f.id}`} key={f.id} className="border border-slate-100 rounded-lg p-3 space-y-2 bg-slate-50/50">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[10px] font-bold text-amber-700">{f.flightNumber} ({f.origin} to {f.destination})</span>
                                  <h5 className="font-bold text-slate-900 text-xs">{f.airline}</h5>
                                </div>
                                <span className="text-xs font-semibold text-slate-600">{f.cargoBookedKg.toLocaleString()} / {f.cargoCapacityKg.toLocaleString()} Kg</span>
                              </div>

                              <div className="space-y-1">
                                <div className="w-full bg-slate-200 h-2 rounded-full">
                                  <div className={`h-2 rounded-full ${percentBooked > 85 ? 'bg-red-500' : 'bg-emerald-600'}`} style={{ width: `${percentBooked}%` }}></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-400">
                                  <span>Belly hold utilization: {percentBooked}%</span>
                                  <span>{f.cargoCapacityKg - f.cargoBookedKg} Kg available</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live cargo bids table */}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
                        <h4 className="font-bold text-xs text-slate-700 tracking-wider uppercase">Dynamic Cargo Bid Ledger</h4>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              <th className="p-4">Sender / Logistics Firm</th>
                              <th className="p-4">Flight / Route</th>
                              <th className="p-4">Consignment Weight</th>
                              <th className="p-4">Bid Value</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 text-right">Actions (Airline Portal)</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs divide-y divide-slate-100">
                            {cargoBids.map((bid) => (
                              <tr id={`cargo-bid-${bid.id}`} key={bid.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4">
                                  <div className="font-bold text-slate-900">{bid.companyName}</div>
                                  <div className="text-[10px] text-slate-400">{new Date(bid.timestamp).toLocaleString()}</div>
                                </td>
                                <td className="p-4">
                                  <div className="font-semibold text-slate-800">{bid.flightNumber}</div>
                                  <div className="text-[10px] text-slate-400">{bid.route}</div>
                                </td>
                                <td className="p-4 font-mono text-slate-700">
                                  {bid.weightKg.toLocaleString()} Kg
                                </td>
                                <td className="p-4 font-extrabold text-slate-950">
                                  ${bid.bidAmountUsd.toLocaleString()}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                    bid.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' :
                                    bid.status === 'Declined' ? 'bg-red-100 text-red-800' :
                                    'bg-amber-100 text-amber-800'
                                  }`}>
                                    {bid.status}
                                  </span>
                                </td>
                                <td className="p-4 text-right">
                                  {bid.status === 'Pending' ? (
                                    <div className="flex gap-2 justify-end">
                                      <button 
                                        id={`accept-bid-${bid.id}`}
                                        onClick={() => handleCargoBidAction(bid.id, 'accept')}
                                        className="bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[10px] font-bold px-2 py-1"
                                      >
                                        Accept Bid
                                      </button>
                                      <button 
                                        id={`decline-bid-${bid.id}`}
                                        onClick={() => handleCargoBidAction(bid.id, 'decline')}
                                        className="bg-red-700 hover:bg-red-800 text-white rounded text-[10px] font-bold px-2 py-1"
                                      >
                                        Decline
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 text-[10px]">Closed Ledger</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* TAB 4: OPERATIONS & IoT TELEMETRY */}
            {activeTab === 'operations' && (
              <div id="tab-operations-pane" className="space-y-6">
                
                {/* Weather Warning & Runway Congestion Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">JKIA AIRPORT (NBO)</span>
                    <h5 className="font-extrabold text-sm text-slate-900">Runway Congestion: LOW</h5>
                    <p className="text-[10px] text-emerald-600">Optimal taxi scheduling</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">MURTALA MUHAMMED (LOS)</span>
                    <h5 className="font-extrabold text-sm text-slate-900">Runway Congestion: HIGH</h5>
                    <p className="text-[10px] text-amber-600">Minor ground delays (15 mins)</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">OR TAMBO (JNB)</span>
                    <h5 className="font-extrabold text-sm text-slate-900">Runway Congestion: MEDIUM</h5>
                    <p className="text-[10px] text-slate-500">Stable wind conditions</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">CAIRO INTERNATIONAL (CAI)</span>
                    <h5 className="font-extrabold text-sm text-red-700">Runway Congestion: SEVERE</h5>
                    <p className="text-[10px] text-red-600">Dust storm warning; 90m delay risks</p>
                  </div>
                </div>

                {/* Airline Partner IoT Predictive Maintenance Analytics */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <Wrench className="w-4 h-4 text-amber-700" />
                      Airline Partner IoT Telemetry (Predictive Aircraft Maintenance)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Automated sensor diagnostics modeling HP turbine temperature stress and vibration metrics across airliner fleets.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {iotTelemetry.map((t) => (
                      <div id={`iot-card-${t.id}`} key={t.id} className={`border rounded-xl p-4 flex flex-col justify-between space-y-3 ${
                        t.maintenanceStatus === 'Urgent Maintenance Required' ? 'border-red-300 bg-red-50/20' :
                        t.maintenanceStatus === 'Advisory' ? 'border-amber-300 bg-amber-50/10' :
                        'border-slate-200 bg-slate-50/30'
                      }`}>
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">{t.airline}</span>
                            <h5 className="font-bold text-slate-900 text-xs">{t.aircraftId}</h5>
                            <p className="text-[10px] text-slate-500">{t.aircraftType}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            t.maintenanceStatus === 'Urgent Maintenance Required' ? 'bg-red-100 text-red-800 animate-pulse' :
                            t.maintenanceStatus === 'Advisory' ? 'bg-amber-100 text-amber-800' :
                            'bg-emerald-100 text-emerald-800'
                          }`}>
                            {t.maintenanceStatus}
                          </span>
                        </div>

                        {/* Core Sensor readouts */}
                        <div className="space-y-1.5 bg-white p-2.5 rounded border border-slate-100 text-[10px] font-mono text-slate-600">
                          <div className="flex justify-between">
                            <span>Engine Cycles count:</span>
                            <span className="font-bold text-slate-800">{t.engineCycles}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Vibration Level (mm/s):</span>
                            <span className={`font-bold ${t.vibrationLevelMmS > 5.0 ? 'text-red-600' : 'text-slate-800'}`}>{t.vibrationLevelMmS} mm/s</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Exhaust Gas Temp (EGT):</span>
                            <span className={`font-bold ${t.exhaustGasTempC > 950 ? 'text-red-600' : 'text-slate-800'}`}>{t.exhaustGasTempC} °C</span>
                          </div>
                        </div>

                        {/* Warning info */}
                        {t.predictedFailureComponent && (
                          <div className="p-2.5 bg-red-100/50 text-red-950 border border-red-200 rounded text-[10px] space-y-1">
                            <p className="font-semibold flex items-center gap-1">
                              <BadgeAlert className="w-3.5 h-3.5 text-red-700" />
                              AI Prediction: Part failure in ~{t.daysToFailurePrediction} days
                            </p>
                            <p className="text-[9px] text-red-900 leading-normal font-medium">{t.predictedFailureComponent}</p>
                          </div>
                        )}

                        {/* Action buttons to trigger resolution */}
                        <div className="pt-2 border-t border-slate-100">
                          {t.maintenanceStatus !== 'Normal' ? (
                            <button
                              id={`resolve-alert-btn-${t.id}`}
                              onClick={() => handleResolveIotAlert(t.id)}
                              className="w-full py-1.5 bg-slate-900 hover:bg-slate-950 text-white rounded text-[10px] font-bold transition-colors"
                            >
                              Dispatch Engineers & Repair Component
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-600 font-bold block text-center py-1">
                              ✓ All telemetry optimal
                            </span>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

                {/* eVTOL & Regional Drones Corridor Tracker */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Kigali Sky Corridor Status */}
                  <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <h4 className="font-bold text-xs uppercase tracking-wider">Kigali Medical eVTOL Drone Sky Corridor</h4>
                      </div>
                      <span className="text-[9px] bg-emerald-500 text-slate-900 px-2 py-0.5 rounded font-bold uppercase">Corridor Active</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-normal">
                      Autonomous battery-powered cargo aircraft routing medication & vaccine parcels across Kigali and regional clinics.
                    </p>

                    <div className="space-y-2">
                      <div className="bg-slate-950/60 p-3 rounded border border-slate-800 space-y-2">
                        <div className="flex justify-between text-[11px]">
                          <span>Active Drone Deliveries today:</span>
                          <span className="font-bold text-amber-400">14 Routes</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span>Weather Risk:</span>
                          <span className="font-bold text-emerald-400">Low (Stable wind shear)</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span>Battery Health index:</span>
                          <span className="font-bold text-slate-300">98% Avg</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Future air taxis routes */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider">Nairobi Regional eVTOL Airport Shuttles</h4>
                      <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-bold uppercase">Scheduled Launch 2026</span>
                    </div>

                    <p className="text-xs text-slate-500 leading-normal">
                      Electric vertical takeoff and landing air taxi corridor from Jomo Kenyatta Airport (NBO) to central business districts, avoiding Nairobi road gridlock.
                    </p>

                    <div className="p-3 bg-slate-50 border border-slate-100 rounded space-y-2">
                      <div className="flex justify-between text-[11px]">
                        <span>Authorized sky-ways:</span>
                        <span className="font-bold text-slate-900">JKIA - Wilson - Westlands Helipad</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span>Emission Offset forecast:</span>
                        <span className="font-bold text-emerald-600">-2.4 Tons CO2 / week</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 5: AI TRAVEL ASSISTANT */}
            {activeTab === 'ai' && (
              <div id="tab-ai-pane" className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <h4 className="font-extrabold text-sm text-slate-900 mb-1">Multi-Agent AI Travel Assistant Gateway</h4>
                  <p className="text-xs text-slate-500">
                    Interact in real-time with five specialized AI agents using Gemini large language models. Select an agent to plan trips, verify luggage telemetry, or review cross-border trade guidelines.
                  </p>
                </div>

                <AiAssistant 
                  onAddAuditLog={(action, portal) => addAuditLog(action, portal)} 
                  onRefreshProfile={fetchState}
                />
              </div>
            )}

            {/* TAB 6: SECURITY & COMPLIANCE AUDIT LOGS */}
            {activeTab === 'security' && (
              <div id="tab-security-pane" className="space-y-6">
                
                {/* Advanced Security Controls Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                    <h4 className="font-bold text-xs text-slate-700 tracking-wider uppercase border-b border-slate-100 pb-2">
                      Pan-African Security & Governance Model
                    </h4>
                    
                    <p className="text-xs text-slate-500 leading-relaxed">
                      All transaction codes, ticketing records, and identity claims are compiled with cryptographic hashing compliant with the African Continental Free Trade Area (AfCFTA) digital rules and global travel association regulations.
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5 p-3 bg-emerald-50 text-emerald-950 border border-emerald-100 rounded-lg text-xs">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <strong className="block font-bold">Biometric Multi-Factor Authentication</strong>
                          <p className="text-[10px] text-emerald-700">All mobile money installment authorization requests require automated SIM biometric handshake signatures.</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 p-3 bg-slate-50 text-slate-950 border border-slate-200 rounded-lg text-xs">
                        <Fingerprint className="w-4 h-4 text-slate-700 shrink-0" />
                        <div>
                          <strong className="block font-bold">Role-Based Access Control (RBAC)</strong>
                          <p className="text-[10px] text-slate-500">Airlines, custom brokers, and travelers operate on segregated system portals with limited scope visibility.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Regulatory & Compliance certifications panel */}
                  <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs tracking-widest text-amber-500 uppercase mb-3">Regulatory Sync Matrix</h4>
                      
                      <ul className="space-y-2 text-xs text-slate-300">
                        <li className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>IATA Travel Pass Synchronization</span>
                          <span className="text-emerald-500 font-semibold">SUCCESSFUL</span>
                        </li>
                        <li className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>AfCFTA Customs Tariff Protocol v2</span>
                          <span className="text-emerald-500 font-semibold">ACTIVE</span>
                        </li>
                        <li className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>Safaricom Pay-bill Handshake Escrow</span>
                          <span className="text-emerald-500 font-semibold">VERIFIED</span>
                        </li>
                        <li className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>W3C Decentralized Identifiers (DIDs)</span>
                          <span className="text-emerald-500 font-semibold">COMPLIANT</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-slate-950 p-2.5 border border-slate-800 rounded font-mono text-[9px] text-slate-400 mt-4 leading-normal">
                      ID Claim: {profile.didNumber}<br />
                      Status: verified_at={new Date().toDateString()}
                    </div>
                  </div>

                </div>

                {/* Dynamic audit log table */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                  <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h4 className="font-bold text-xs text-slate-700 tracking-wider uppercase">Tamper-Evident Security & Audit Ledger</h4>
                    <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded">Compliance Logs</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          <th className="p-4">Timestamp UTC</th>
                          <th className="p-4">Security Domain / Portal</th>
                          <th className="p-4">Trigger User / Client ID</th>
                          <th className="p-4">Action Taken / Verification State</th>
                          <th className="p-4 text-right">MFA Sign-off</th>
                        </tr>
                      </thead>
                      <tbody className="text-xs divide-y divide-slate-100 font-mono text-slate-600">
                        {auditLogs.map((log, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 text-[10px] text-slate-400">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="p-4 text-slate-800 font-semibold text-[11px]">
                              {log.portal || 'Central Gateway'}
                            </td>
                            <td className="p-4 text-[11px]">
                              {log.user || 'oderowickliffe1@gmail.com'}
                            </td>
                            <td className="p-4 text-slate-700 text-[11px]">
                              {log.action}
                            </td>
                            <td className="p-4 text-right">
                              <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5 font-bold uppercase">
                                VERIFIED
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

          </>
        )}

      </main>

      {/* Footer info banner */}
      <footer id="super-app-footer" className="bg-slate-900 text-white py-8 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
            <div>
              <p className="font-bold text-slate-200">SafariLink African Travel Super App</p>
              <p className="text-[11px] mt-0.5 text-slate-500">Unifying Flights, Hotels, Cargo, and Financial Products across Africa.</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#" onClick={(e) => { e.preventDefault(); alert("System architecture compliant with IATA NDC exchange and AfCFTA e-Logistics rules."); }} className="hover:underline">Legal Compliance</a>
              <a href="#" onClick={(e) => { e.preventDefault(); alert("Decentralized PAN-African Identities (DIDs) encrypted under secure public keys."); }} className="hover:underline">Digital Identity Policy</a>
              <a href="#" onClick={(e) => { e.preventDefault(); alert("Mobile money escrow accounts synchronized directly via Safaricom, MTN and Orange gateway nodes."); }} className="hover:underline">Escrow Policy</a>
            </div>
          </div>
          <p className="text-center text-[10px] text-slate-600 mt-6 border-t border-slate-800 pt-4">
            © 2026 SafariLink Technologies. All rights reserved. Built with Gemini 3.5 Flash server-side AI integrations.
          </p>
        </div>
      </footer>

      {showGoogleAuthModal && (
        <div id="google-auth-modal" className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[100] p-4 animate-fade-in">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col p-6 relative">
            <button 
              onClick={() => setShowGoogleAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Google Logo */}
            <div className="flex flex-col items-center mb-6">
              <svg className="w-8 h-8 mb-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.47-.47-.84-1.03-1.03-1.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <h3 className="text-xl font-bold tracking-tight text-slate-900">Sign in with Google</h3>
              <p className="text-xs text-slate-500 mt-1">to continue to Nia Pan-African Hub</p>
            </div>

            {customAuthError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-900 rounded-lg text-xs leading-relaxed">
                {customAuthError}
              </div>
            )}

            {/* Sandbox Notice */}
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 text-amber-950 rounded-lg text-[11px] leading-relaxed">
              <strong className="font-extrabold flex items-center gap-1 mb-0.5 text-amber-900">
                <Sparkles className="w-3.5 h-3.5" /> iFrame Sandboxed Environment
              </strong>
              Due to modern browser security partitioning, live Google Popups can be blocked inside the preview iframe. Please choose an **Instant Verified Account** or define a custom one below.
            </div>

            {/* Accounts List */}
            <div className="space-y-2 mb-6">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Instant Verified Accounts</p>
              
              <button 
                onClick={() => handleSimulatedLogin('oderowickliffe1@gmail.com', 'Odero Wickliffe')}
                className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-amber-600">
                    OW
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-800">Odero Wickliffe</span>
                    <span className="block text-[10px] text-slate-500">oderowickliffe1@gmail.com</span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5 font-bold uppercase group-hover:bg-emerald-100">
                  KENYAN
                </span>
              </button>

              <button 
                onClick={() => handleSimulatedLogin('amina.diop@africatravel.org', 'Amina Diop')}
                className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-amber-600">
                    AD
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-800">Amina Diop</span>
                    <span className="block text-[10px] text-slate-500">amina.diop@africatravel.org</span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5 font-bold uppercase group-hover:bg-emerald-100">
                  SENEGALESE
                </span>
              </button>

              <button 
                onClick={() => handleSimulatedLogin('tariq.mensah@ghana-airways.com', 'Tariq Mensah')}
                className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-amber-600">
                    TM
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-800">Tariq Mensah</span>
                    <span className="block text-[10px] text-slate-500">tariq.mensah@ghana-airways.com</span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-full px-2 py-0.5 font-bold uppercase group-hover:bg-emerald-100">
                  GHANAIAN
                </span>
              </button>
            </div>

            {/* Custom Account Section */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Or Use Custom Google Account</p>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1">Google Email</label>
                  <input 
                    type="email" 
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="e.g. user@gmail.com"
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <button 
                onClick={() => {
                  if (!customName || !customEmail) {
                    setCustomAuthError("Please provide both name and email to sign in.");
                    return;
                  }
                  if (!customEmail.includes('@')) {
                    setCustomAuthError("Please provide a valid Google email address.");
                    return;
                  }
                  handleSimulatedLogin(customEmail, customName);
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Sign In with Custom Account
              </button>
            </div>

            {/* Live Popup Fallback */}
            <div className="border-t border-slate-100 mt-4 pt-3 flex flex-col gap-1.5">
              <button 
                onClick={handleRealPopupLogin}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[11px] py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current text-slate-500" viewBox="0 0 24 24">
                  <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.3.65 4.5 1.8l2.423-2.424C17.347 1.74 14.933 1 12.24 1a9.96 9.96 0 0 0-10 10c0 5.52 4.48 10 10 10 5.82 0 10-4.1 10-10 0-.615-.055-1.2-.16-1.715H12.24z"/>
                </svg>
                <span>Launch Live Google Pop-up</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
