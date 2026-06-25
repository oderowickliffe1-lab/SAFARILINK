/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express app
const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini API
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Simulated Persistent Server State (Database)
let flights = [
  {
    id: "f1",
    flightNumber: "KQ-512",
    airline: "Kenya Airways",
    airlineCode: "KQ",
    origin: "NBO",
    originCity: "Nairobi",
    destination: "LOS",
    destinationCity: "Lagos",
    departureTime: "08:30 AM",
    arrivalTime: "11:45 AM",
    price: 480,
    status: "On Time" as const,
    delayPrediction: { probability: 12, reason: "Clear skies and optimal flight corridor path." },
    cargoCapacityKg: 8000,
    cargoBookedKg: 5200
  },
  {
    id: "f2",
    flightNumber: "ET-302",
    airline: "Ethiopian Airlines",
    airlineCode: "ET",
    origin: "ADD",
    originCity: "Addis Ababa",
    destination: "JNB",
    destinationCity: "Johannesburg",
    departureTime: "10:15 AM",
    arrivalTime: "03:40 PM",
    price: 520,
    status: "On Time" as const,
    delayPrediction: { probability: 8, reason: "Excellent fleet rotation scheduled." },
    cargoCapacityKg: 12000,
    cargoBookedKg: 9100
  },
  {
    id: "f3",
    flightNumber: "MS-842",
    airline: "EgyptAir",
    airlineCode: "MS",
    origin: "CAI",
    originCity: "Cairo",
    destination: "CMN",
    destinationCity: "Casablanca",
    departureTime: "01:20 PM",
    arrivalTime: "06:15 PM",
    price: 610,
    status: "Delayed" as const,
    delayPrediction: { probability: 85, reason: "Severe dust storm activity forecasted over West Sahara airspace." },
    cargoCapacityKg: 9000,
    cargoBookedKg: 8500
  },
  {
    id: "f4",
    flightNumber: "W3-401",
    airline: "Arik Air",
    airlineCode: "W3",
    origin: "LOS",
    originCity: "Lagos",
    destination: "ACC",
    destinationCity: "Accra",
    departureTime: "04:30 PM",
    arrivalTime: "05:15 PM",
    price: 190,
    status: "Boarding" as const,
    delayPrediction: { probability: 45, reason: "Ground congestion at Murtala Muhammed Airport Runway 18L." },
    cargoCapacityKg: 4000,
    cargoBookedKg: 1500
  },
  {
    id: "f5",
    flightNumber: "SA-321",
    airline: "South African Airways",
    airlineCode: "SA",
    origin: "JNB",
    originCity: "Johannesburg",
    destination: "KGL",
    destinationCity: "Kigali",
    departureTime: "07:00 AM",
    arrivalTime: "11:15 AM",
    price: 450,
    status: "On Time" as const,
    delayPrediction: { probability: 15, reason: "Stable regional air currents." },
    cargoCapacityKg: 6000,
    cargoBookedKg: 3100
  }
];

let hotels = [
  {
    id: "h1",
    name: "Villa Rosa Kempinski",
    city: "Nairobi",
    country: "Kenya",
    rating: 4.9,
    pricePerNight: 240,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60",
    amenities: ["Spa", "Pool", "Safari Booking", "Fast Fiber Internet", "Meeting Rooms"],
    totalRooms: 120,
    availableRooms: 18
  },
  {
    id: "h2",
    name: "Saxon Hotel & Villas",
    city: "Johannesburg",
    country: "South Africa",
    rating: 4.8,
    pricePerNight: 350,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&auto=format&fit=crop&q=60",
    amenities: ["Private Pool", "Helipad", "Fine Dining", "Lush Gardens", "24/7 Butler"],
    totalRooms: 54,
    availableRooms: 4
  },
  {
    id: "h3",
    name: "Radisson Blu Anchorage",
    city: "Lagos",
    country: "Nigeria",
    rating: 4.5,
    pricePerNight: 195,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&auto=format&fit=crop&q=60",
    amenities: ["Waterfront View", "Gym", "High Security", "Executive Lounge", "Business Center"],
    totalRooms: 170,
    availableRooms: 34
  },
  {
    id: "h4",
    name: "Riad Fès Relais & Châteaux",
    city: "Fes",
    country: "Morocco",
    rating: 4.7,
    pricePerNight: 160,
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&auto=format&fit=crop&q=60",
    amenities: ["Moroccan Bath", "Rooftop Terrace", "Cooking Classes", "Andalusian Architecture"],
    totalRooms: 30,
    availableRooms: 7
  },
  {
    id: "h5",
    name: "The Retreat Kigali",
    city: "Kigali",
    country: "Rwanda",
    rating: 4.9,
    pricePerNight: 280,
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&auto=format&fit=crop&q=60",
    amenities: ["100% Eco-friendly", "Private Plunge Pool", "Wellness Center", "Farm-to-Table Menu"],
    totalRooms: 20,
    availableRooms: 2
  }
];

let tourPackages = [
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
];

let cargoBids = [
  {
    id: "cb1",
    flightId: "f1",
    flightNumber: "KQ-512",
    route: "NBO -> LOS",
    companyName: "AfriFlowers Exporters Ltd",
    weightKg: 650,
    bidAmountUsd: 1450,
    status: "Pending" as const,
    timestamp: "2026-06-25T02:15:00Z"
  },
  {
    id: "cb2",
    flightId: "f2",
    flightNumber: "ET-302",
    route: "ADD -> JNB",
    companyName: "Kofi Cocoa Co.",
    weightKg: 1200,
    bidAmountUsd: 2800,
    status: "Accepted" as const,
    timestamp: "2026-06-25T01:30:00Z"
  },
  {
    id: "cb3",
    flightId: "f4",
    flightNumber: "W3-401",
    route: "LOS -> ACC",
    companyName: "Aliko Logistics Africa",
    weightKg: 400,
    bidAmountUsd: 950,
    status: "Pending" as const,
    timestamp: "2026-06-25T03:55:00Z"
  }
];

let iotTelemetry = [
  {
    id: "iot1",
    aircraftId: "5Y-KQA (Dreamliner)",
    aircraftType: "Boeing 787-8",
    airline: "Kenya Airways",
    engineCycles: 1420,
    vibrationLevelMmS: 1.8,
    exhaustGasTempC: 840,
    oilPressurePsi: 65,
    maintenanceStatus: "Normal" as const
  },
  {
    id: "iot2",
    aircraftId: "ET-AOV (A350)",
    aircraftType: "Airbus A350-900",
    airline: "Ethiopian Airlines",
    engineCycles: 2310,
    vibrationLevelMmS: 5.4,
    exhaustGasTempC: 985,
    oilPressurePsi: 28,
    maintenanceStatus: "Urgent Maintenance Required" as const,
    predictedFailureComponent: "HP Turbine Blade Micro-fracture & Hydraulic pressure drop",
    daysToFailurePrediction: 3
  },
  {
    id: "iot3",
    aircraftId: "5N-ARA (Classic)",
    aircraftType: "Boeing 737-800",
    airline: "Arik Air",
    engineCycles: 4120,
    vibrationLevelMmS: 4.2,
    exhaustGasTempC: 910,
    oilPressurePsi: 45,
    maintenanceStatus: "Advisory" as const,
    predictedFailureComponent: "Fuel Pump Impeller Wear",
    daysToFailurePrediction: 14
  }
];

let travelerProfiles: Record<string, any> = {
  "oderowickliffe1@gmail.com": {
    id: "u1",
    fullName: "Odero Wickliffe",
    passportNumber: "AK9841203",
    nationality: "Kenyan",
    didNumber: "DID-AFR-KE-8492047B",
    email: "oderowickliffe1@gmail.com",
    phone: "+254 712 345678",
    currency: "KES",
    language: "English",
    loyaltyPoints: 12500,
    loyaltyTier: "Gold",
    mobileMoneyBalance: {
      mpesa: 45000,
      mtnMomo: 12000,
      orangeMoney: 5000,
      airtelMoney: 8000
    },
    installmentPlans: [
      {
        id: "ip1",
        title: "Nairobi to Lagos Flight Plan",
        totalAmount: 52000,
        paidAmount: 26000,
        installmentsCount: 4,
        installmentsPaid: 2,
        nextDueDate: "2026-07-10",
        type: "SaveNowTravelLater"
      },
      {
        id: "ip2",
        title: "Gorilla Trekking Eco-Lodge Holiday",
        totalAmount: 180000,
        paidAmount: 45000,
        installmentsCount: 8,
        installmentsPaid: 2,
        nextDueDate: "2026-07-01",
        type: "TravelNowPayLater"
      }
    ]
  }
};

function getProfileForRequest(req: any) {
  const email = (req.headers["x-user-email"] as string) || "oderowickliffe1@gmail.com";
  const fullName = (req.headers["x-user-name"] as string) || "Odero Wickliffe";

  if (!travelerProfiles[email]) {
    const names = fullName.split(" ");
    const emailPrefix = email.split("@")[0]?.toUpperCase() || "KE";
    const randNum = Math.floor(100000 + Math.random() * 900000);
    const didNum = `DID-AFR-${emailPrefix.substring(0, 2)}-${randNum}B`;
    const passport = `AK${Math.floor(1000000 + Math.random() * 9000000)}`;

    travelerProfiles[email] = {
      id: "u_" + Math.random().toString(36).substring(2, 11),
      fullName: fullName,
      passportNumber: passport,
      nationality: "Kenyan",
      didNumber: didNum,
      email: email,
      phone: "+254 712 " + Math.floor(100000 + Math.random() * 900000),
      currency: "KES",
      language: "English",
      loyaltyPoints: 5000,
      loyaltyTier: "Silver",
      mobileMoneyBalance: {
        mpesa: 20000,
        mtnMomo: 5000,
        orangeMoney: 2000,
        airtelMoney: 3000
      },
      installmentPlans: []
    };
  }
  return travelerProfiles[email];
}

// Log Audit System
let auditLogs: { timestamp: string; action: string; portal: string; user: string }[] = [
  { timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), action: "e-DiD Authentication verification successful", portal: "Traveler Portal", user: "oderowickliffe1@gmail.com" },
  { timestamp: new Date(Date.now() - 3600000).toISOString(), action: "Bidding transaction verification initialized", portal: "Logistics Portal", user: "AfriFlowers Exporters Ltd" },
  { timestamp: new Date(Date.now() - 1800000).toISOString(), action: "M-Pesa authorization code sent", portal: "Finance Gateway", user: "oderowickliffe1@gmail.com" }
];

// API Endpoints
app.get("/api/flights", (req, res) => {
  res.json(flights);
});

app.post("/api/flights/book", (req, res) => {
  const travelerProfile = getProfileForRequest(req);
  const { flightId, paymentMethod, installmentType } = req.body;
  const flight = flights.find(f => f.id === flightId);
  if (!flight) {
    return res.status(404).json({ error: "Flight not found" });
  }

  // Deduct/simulate payments
  let planMessage = "";
  if (installmentType === "SaveNowTravelLater" || installmentType === "TravelNowPayLater") {
    const plan = {
      id: `ip${Date.now()}`,
      title: `${flight.originCity} to ${flight.destinationCity} Plan`,
      totalAmount: Math.round(flight.price * 115), // approximate KES or equivalent
      paidAmount: installmentType === "SaveNowTravelLater" ? Math.round(flight.price * 115 / 4) : 0,
      installmentsCount: 4,
      installmentsPaid: installmentType === "SaveNowTravelLater" ? 1 : 0,
      nextDueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
      type: installmentType as any
    };
    travelerProfile.installmentPlans.push(plan);
    planMessage = `Created installment plan: ${plan.title}`;
  } else {
    // Immediate payment
    const deduction = flight.price * 115; // KES scale
    if (paymentMethod === "mpesa") {
      travelerProfile.mobileMoneyBalance.mpesa -= deduction;
    } else if (paymentMethod === "mtnMomo") {
      travelerProfile.mobileMoneyBalance.mtnMomo -= deduction;
    }
  }

  // Add loyalty points
  const pointsEarned = Math.round(flight.price * 1.5);
  travelerProfile.loyaltyPoints += pointsEarned;

  // Log audit
  const log = {
    timestamp: new Date().toISOString(),
    action: `Booked flight ${flight.flightNumber} via ${paymentMethod || "Installment Plan"}. Points earned: ${pointsEarned}.`,
    portal: "Traveler Portal",
    user: travelerProfile.email
  };
  auditLogs.unshift(log);

  res.json({
    success: true,
    message: `Flight ${flight.flightNumber} booked successfully! ${planMessage}`,
    profile: travelerProfile,
    auditLogs
  });
});

app.get("/api/hotels", (req, res) => {
  res.json(hotels);
});

app.post("/api/hotels/book", (req, res) => {
  const travelerProfile = getProfileForRequest(req);
  const { hotelId, paymentMethod } = req.body;
  const hotel = hotels.find(h => h.id === hotelId);
  if (!hotel) {
    return res.status(404).json({ error: "Hotel not found" });
  }
  if (hotel.availableRooms <= 0) {
    return res.status(400).json({ error: "No available rooms left" });
  }

  hotel.availableRooms--;
  const cost = hotel.pricePerNight * 115;
  if (paymentMethod === "mpesa") travelerProfile.mobileMoneyBalance.mpesa -= cost;

  // Add points
  const pointsEarned = Math.round(hotel.pricePerNight * 2);
  travelerProfile.loyaltyPoints += pointsEarned;

  // Audit
  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action: `Booked hotel ${hotel.name} for 1 night. Price: ${hotel.pricePerNight} USD. Points: ${pointsEarned}`,
    portal: "Traveler Portal",
    user: travelerProfile.email
  });

  res.json({
    success: true,
    message: `Hotel ${hotel.name} booked successfully!`,
    profile: travelerProfile,
    hotels,
    auditLogs
  });
});

app.get("/api/cargo", (req, res) => {
  res.json(cargoBids);
});

app.post("/api/cargo/bid", (req, res) => {
  const { flightId, weightKg, bidAmountUsd, companyName } = req.body;
  const flight = flights.find(f => f.id === flightId);
  if (!flight) {
    return res.status(404).json({ error: "Flight not found" });
  }

  const newBid = {
    id: `cb${Date.now()}`,
    flightId,
    flightNumber: flight.flightNumber,
    route: `${flight.origin} -> ${flight.destination}`,
    companyName: companyName || "Global Cargo Bidder",
    weightKg: Number(weightKg),
    bidAmountUsd: Number(bidAmountUsd),
    status: "Pending" as const,
    timestamp: new Date().toISOString()
  };

  cargoBids.unshift(newBid);

  // Audit
  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action: `New logistics bid registered: ${newBid.weightKg}kg for flight ${newBid.flightNumber} at $${newBid.bidAmountUsd}`,
    portal: "Logistics Portal",
    user: companyName
  });

  res.json({ success: true, bids: cargoBids, auditLogs });
});

app.post("/api/cargo/bid/action", (req, res) => {
  const { bidId, action } = req.body; // 'accept' or 'decline'
  const bid = cargoBids.find(b => b.id === bidId);
  if (!bid) {
    return res.status(404).json({ error: "Bid not found" });
  }

  bid.status = (action === "accept" ? "Accepted" : "Declined") as any;

  if (action === "accept") {
    // Add cargo weight to flight
    const flight = flights.find(f => f.id === bid.flightId);
    if (flight) {
      flight.cargoBookedKg = Math.min(flight.cargoCapacityKg, flight.cargoBookedKg + bid.weightKg);
    }
  }

  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action: `Logistics bid ${bidId} was ${bid.status} by Airline manager`,
    portal: "Airline Portal",
    user: "Airline Administrator"
  });

  res.json({ success: true, bids: cargoBids, flights, auditLogs });
});

app.get("/api/iot", (req, res) => {
  res.json(iotTelemetry);
});

app.post("/api/iot/alert", (req, res) => {
  const { telemetryId } = req.body;
  const item = iotTelemetry.find(t => t.id === telemetryId);
  if (!item) {
    return res.status(404).json({ error: "Telemetry point not found" });
  }

  item.maintenanceStatus = "Normal";
  delete item.predictedFailureComponent;
  delete item.daysToFailurePrediction;

  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action: `Aircraft maintenance completed for ${item.aircraftId}. System telemetry reset to optimal performance.`,
    portal: "Airline Portal",
    user: "AeroEngineer Chief"
  });

  res.json({ success: true, telemetry: iotTelemetry, auditLogs });
});

app.get("/api/profile", (req, res) => {
  const travelerProfile = getProfileForRequest(req);
  res.json(travelerProfile);
});

app.post("/api/profile", (req, res) => {
  const travelerProfile = getProfileForRequest(req);
  const { fullName, phone, language, currency } = req.body;
  travelerProfile.fullName = fullName || travelerProfile.fullName;
  travelerProfile.phone = phone || travelerProfile.phone;
  travelerProfile.language = language || travelerProfile.language;
  travelerProfile.currency = currency || travelerProfile.currency;

  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action: "Traveler Digital Identity profile updated",
    portal: "Traveler Portal",
    user: travelerProfile.email
  });

  res.json({ success: true, profile: travelerProfile, auditLogs });
});

app.get("/api/audit-logs", (req, res) => {
  res.json(auditLogs);
});

// Multi-Agent Gemini Chat Assistant Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, activeAgent } = req.body; // activeAgent can be 'travel', 'support', 'logistics', 'finance', 'operations'
  const lastMessage = messages[messages.length - 1]?.text || "";

  // Prepare fallback simulation in case API key is missing or calls fail
  const getFallbackResponse = (agent: string, input: string): { text: string; suggestions: string[] } => {
    const inputLower = input.toLowerCase();
    switch (agent) {
      case "travel":
        if (inputLower.includes("itinerary") || inputLower.includes("plan")) {
          return {
            text: "Based on our curated traveler itineraries, I recommend a **5-day East African Safari Odyssey**:\n\n* **Day 1**: Arrive at Jomo Kenyatta Airport (NBO). Transfer in an eco-electric shuttle to Villa Rosa Kempinski.\n* **Day 2**: Private electric flight to Maasai Mara National Reserve. Sunset game drive.\n* **Day 3**: Dawn hot-air balloon safari over the Mara River wildebeest crossing.\n* **Day 4**: Cultural interaction with Maasai warriors, highlighting local conservation projects.\n* **Day 5**: Fly back to Nairobi; evening gourmet dinner at Carnivore before your departure flight.",
            suggestions: ["Predict flight fares", "Check eco-hotel availability", "Ask support about visa steps"]
          };
        }
        if (inputLower.includes("fare") || inputLower.includes("price") || inputLower.includes("predict")) {
          return {
            text: "🔍 **AI Fare Intelligence Prediction**:\n\nFlights from **Nairobi (NBO) to Lagos (LOS)** are currently averaging **$480**.\n* **Trend Forecast**: Prices are predicted to *drop by 8%* over the next 10 days due to Ethiopian Airlines adding a larger Airbus A350 capacity on the regional hub.\n* **Recommendation**: **Hold booking** for 3 days or set a price alert. However, if using mobile money installment plans, locking in today avoids major currency exchange volatility.",
            suggestions: ["Book this flight now", "Learn about financing options", "Ask about eVTOL air taxis"]
          };
        }
        return {
          text: "Habari! I am your **African Travel Planner**. I can generate personalized tour itineraries, predict regional flight fares across major African hubs, and recommend hidden gems from Senegal to Zanzibar! 🌍 How can I elevate your travel today?",
          suggestions: ["Plan 5-day Kenya Safari", "Predict fares NBO -> LOS", "Show eco-hotels in Kigali"]
        };

      case "support":
        if (inputLower.includes("bag") || inputLower.includes("luggage") || inputLower.includes("baggage")) {
          return {
            text: "🧳 **Real-Time Baggage Telemetry**:\n\n* **Tag ID**: `AQ-849204` (Linked to flight KQ-512)\n* **Last Sensor Scan**: Nairobi Jomo Kenyatta Airport (Terminal 1A Departure Gate Hold)\n* **Status**: Loaded into cargo container **C-4B**. Your luggage is safe and confirmed on board.\n* **Destination Hub**: Lagos Murtala Muhammed Airport (Terminal 1 Cargo Carousel 3).",
            suggestions: ["Check flight progress", "Rebook flight ET-302", "Get airport congestion alerts"]
          };
        }
        if (inputLower.includes("delay") || inputLower.includes("cancel") || inputLower.includes("rebook")) {
          return {
            text: "⚠️ **Disruption Management & Smart Rebooking**:\n\nFlight **MS-842** (Cairo to Casablanca) is currently showing a **90-minute delay** due to high-altitude Sahara dust storms.\n\n* **Auto-Rebooking Suggestion**: We have reserved a priority seat for you on **ET-412** as a backup connection through Addis Ababa, leaving only 30 minutes later, at no extra cost.\n* **Visa status**: Transiting via Addis Ababa does not require an additional transit visa for your passport type.",
            suggestions: ["Confirm rebooking", "Track baggage tag AQ-849204", "Get delay forecast reason"]
          };
        }
        return {
          text: "Jambo! I am your **Support & Disruption Manager**. I monitor delays, automate rebooking during flight changes, and provide active baggage tracking through global RFID integrations. What support can I offer?",
          suggestions: ["Track baggage AQ-849204", "Simulate delayed flight", "Help with canceled ticket"]
        };

      case "logistics":
        if (inputLower.includes("custom") || inputLower.includes("tax") || inputLower.includes("afcfta") || inputLower.includes("border")) {
          return {
            text: "📦 **Pan-African Customs & AfCFTA Trade Advisor**:\n\nShipping cargo from **Nairobi (Kenya) to Lagos (Nigeria)**:\n\n1. **COMESA/AfCFTA Tariff Rules**: Under the African Continental Free Trade Area, certified agricultural exports (e.g. cut flowers, tea) qualify for **0% import tariff** when accompanied by an AfCFTA Certificate of Origin.\n2. **Customs Clearance**: Clearing at Lagos LOS typically takes 18 hours if electronic pre-clearance documents are submitted via the Safarilink portal.\n3. **Restricted Items**: Direct imports of certain electronics require standard SONCAP certification.",
            suggestions: ["Bid for cargo space", "Calculate shipping tariffs", "Ask Operations about route optimization"]
          };
        }
        if (inputLower.includes("bid") || inputLower.includes("space") || inputLower.includes("rate")) {
          return {
            text: "🚛 **Dynamic Cargo Marketplace Insights**:\n\n* Passenger flights have **available belly hold capacity** of up to 4,000Kg on flight KQ-512 today.\n* **Current Average Bid**: $2.20 per Kg.\n* **Smart Suggestion**: Bidding $2.15/Kg for flowers is highly likely to be accepted because the airline is prioritizing perishable fresh goods on this route.",
            suggestions: ["Submit cargo bid for KQ-512", "AfCFTA customs handbook", "Track cross-border cargo ship"]
          };
        }
        return {
          text: "Welcome! I am your **African Logistics Coordinator**. I optimize cross-border cargo flows, provide guidance on AfCFTA trade customs, and help you bid for passenger flight belly-hold cargo space. What are you shipping?",
          suggestions: ["AfCFTA trade rules NBO -> LOS", "Check flight hold space", "Calculate flower export rates"]
        };

      case "finance":
        if (inputLower.includes("money") || inputLower.includes("mpesa") || inputLower.includes("momo") || inputLower.includes("orange")) {
          return {
            text: "💳 **Integrated Mobile Money Portal**:\n\nOur system directly connects with major African mobile payment carriers:\n\n* **M-Pesa** (East Africa): Connected to your registered wallet. Instant payment.\n* **MTN MoMo** (West/South Africa): Supported for direct checkout.\n* **Orange Money** (North/Francophone Africa): Enabled.\n\n* **Security Alert**: All mobile money transfers utilize biometric MFA confirmation sent directly to your registered SIM card.",
            suggestions: ["Book via M-Pesa installment", "Learn Save Now Travel Later", "Check currency exchange rates"]
          };
        }
        if (inputLower.includes("save") || inputLower.includes("pay later") || inputLower.includes("installment") || inputLower.includes("finance")) {
          return {
            text: "📈 **Financing & Savings Plans (Save Now, Travel Later)**:\n\n* **Save Now, Travel Later (SNTL)**: Lock in today's cheap flight fares ($480) with a **25% deposit**. Save the remaining balance over 4 weekly automated mobile money installments. No interest fees or credit checks.\n* **Travel Now, Pay Later (TNPL)**: Fly today and pay over 3 to 6 months with our underwriting partners (8% annualized rate). Requires biometric identity verification.",
            suggestions: ["Create Save Now plan", "Apply for Travel Now financing", "Convert KES to NGN rates"]
          };
        }
        return {
          text: "Greetings! I am your **Travel Finance Advisor**. I can set up interest-free 'Save Now, Travel Later' savings schedules, calculate mobile money transactions, and recommend hedges against currency exchange rates. How can I assist?",
          suggestions: ["Explain Save Now plan", "Convert KES to USD rates", "Connect MTN MoMo wallet"]
        };

      case "operations":
        if (inputLower.includes("maintenance") || inputLower.includes("iot") || inputLower.includes("turbine")) {
          return {
            text: "🛠️ **Airline Partner Predictive Maintenance Analytics**:\n\n* **Focus Aircraft**: `ET-AOV (Airbus A350-900)`\n* **AI Diagnostic Model**: High-temperature thermal stresses detected on HP Turbine Blades (Exhaust Gas Temp reading: **985°C**, which is 35°C above standard thresholds).\n* **Vibration Analysis**: Vibration level is at **5.4 mm/s** (Critical threshold is 5.0 mm/s).\n* **Maintenance Order**: Preventative blade replacement recommended within the next **3 days** to avoid engine failure.",
            suggestions: ["Reset telemetry metrics", "Check fleet flight schedules", "View airport runway congestion"]
          };
        }
        if (inputLower.includes("evtol") || inputLower.includes("drone") || inputLower.includes("taxi")) {
          return {
            text: "🚁 **Future Mobility: eVTOL & Cargo Drone Logistics**:\n\n* **Kigali Sky Corridor**: Currently operating 4 medical eVTOL drone routes to regional clinics.\n* **Nairobi eVTOL Hub**: Approved routes from Jomo Kenyatta Airport (NBO) to Wilson Airport (WIL) and Westlands Helipad. Fleet utilization is at **85%**.\n* **Carbon Metrics**: Drone shipping has saved approximately **340kg of CO2** today compared to light-truck transfers.",
            suggestions: ["View Kigali drone corridor map", "Analyze weather risk NBO", "Check airport runways status"]
          };
        }
        return {
          text: "Salute! I am the **Operations & Fleet Optimizer**. I track aircraft telemetry for predictive maintenance, coordinate eVTOL/drone regional routes, analyze Sahara weather risks, and predict runway delays at major airport hubs.",
          suggestions: ["A350 engine IoT telemetry", "eVTOL cargo routes", "Airport congestion forecast"]
        };

      default:
        return {
          text: "Hello! I am your African Travel ecosystem intelligence. Let me know how I can help.",
          suggestions: ["Search flights", "Book hotels", "Track cargo shipments"]
        };
    }
  };

  const client = getGeminiClient();
  if (!client) {
    // Return high-fidelity fallback response if API key is not configured,
    // plus a helpful message in a header or property
    const fallback = getFallbackResponse(activeAgent, lastMessage);
    return res.json({
      text: fallback.text,
      suggestions: fallback.suggestions,
      isSimulated: true,
      message: "Showing simulated high-fidelity response. Set GEMINI_API_KEY in Settings > Secrets for real-time AI generative responses!"
    });
  }

  try {
    // Generate real response using Gemini model!
    const agentInstructions: { [key: string]: string } = {
      travel: "You are the Travel Assistant for the African Travel Super App. You help with personalized Pan-African itinerary planning, flight fare prediction, eco-tourism recommendations, and localized sights. Keep your answers engaging, well-formatted with markdown and lists, and emphasize African destinations (e.g., Maasai Mara, Serengeti, Table Mountain, Victoria Falls, Marrakech). Provide 3 short suggested quick questions.",
      support: "You are the Support Agent for the African Travel Super App. You handle travel disruptions, baggage tracking, auto-rebooking alternatives, and support questions (e.g. Arik Air delays, missing baggage, flight changes). Keep answers reassuring, structured, and action-oriented. Provide 3 suggested follow-up actions.",
      logistics: "You are the Logistics Coordinator for the African Travel Super App. You advise on AfCFTA trade policies, custom clearance rules at African borders, cargo bidding optimization, and air cargo routes. Keep your responses highly analytical, referencing trade protocols (COMESA, ECOWAS, AfCFTA). Provide 3 suggested questions.",
      finance: "You are the Finance Advisor for the African Travel Super App. You specialize in mobile money checkouts (M-Pesa, MTN MoMo, Orange Money), currency conversion risk, and 'Save Now, Travel Later' (SNTL) or 'Travel Now, Pay Later' (TNPL) schedules. Keep answers practical, detailing how interest-free installments benefit travelers. Provide 3 follow-up steps.",
      operations: "You are the Operations Optimizer for the African Travel Super App. You deal with airline partner IoT telemetry, predictive maintenance, weather risk calculations, airport congestion metrics, and eVTOL/drone sky corridors. Keep your response highly technical, mentioning sensor data (vibration, temperature) or air taxi routing. Provide 3 recommended actions."
    };

    const sysInstruction = agentInstructions[activeAgent] || "You are an AI assistant in the African Travel Super App.";

    const contents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // Generate content using gemini-3.5-flash
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: sysInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I apologize, I could not generate a response. Please try again.";

    // Parse out or generate suggestions based on replyText
    let suggestions = ["Ask about flights", "Explore tour packages", "Check my identity wallet"];
    if (activeAgent === "travel") suggestions = ["Plan 5-day Kenya Safari", "Predict fares NBO -> LOS", "Show hotels in Johannesburg"];
    else if (activeAgent === "support") suggestions = ["Track baggage tag AQ-849204", "Simulate delayed flight", "Arik Air flight status"];
    else if (activeAgent === "logistics") suggestions = ["AfCFTA customs rules", "Cargo hold space", "Calculate flower export rates"];
    else if (activeAgent === "finance") suggestions = ["Explain Save Now plan", "MTN MoMo checkouts", "Current currency rates"];
    else if (activeAgent === "operations") suggestions = ["A350 engine IoT telemetry", "Kigali eVTOL corridors", "Weather alerts"];

    res.json({
      text: replyText,
      suggestions: suggestions,
      isSimulated: false
    });
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    const fallback = getFallbackResponse(activeAgent, lastMessage);
    
    // Create a beautiful, polished notice instead of a raw traceback string
    let alertMessage = "Offline Simulator Mode active.";
    const errStr = (error?.message || String(error)).toLowerCase();
    
    if (errStr.includes("503") || errStr.includes("unavailable") || errStr.includes("high demand") || errStr.includes("busy")) {
      alertMessage = "The live Gemini AI model is currently experiencing extremely high demand. We have seamlessly switched to our high-fidelity, offline-first local simulation so you can keep exploring without disruption!";
    } else if (errStr.includes("429") || errStr.includes("quota") || errStr.includes("limit")) {
      alertMessage = "The live AI API quota has been reached. We've automatically activated our interactive offline simulator!";
    } else if (errStr.includes("api key") || errStr.includes("auth") || errStr.includes("key is invalid")) {
      alertMessage = "The Gemini API key is missing or invalid. Enjoy our fully functional offline travel simulation!";
    } else {
      alertMessage = "The live AI gateway is temporarily busy. Switched to high-fidelity simulated response.";
    }

    res.json({
      text: `💡 **AI Simulator Mode Active**\n${alertMessage}\n\n---\n\n${fallback.text}`,
      suggestions: fallback.suggestions,
      isSimulated: true
    });
  }
});

async function startServer() {
  // Serve frontend assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
