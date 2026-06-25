/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TravelerProfile {
  id: string;
  fullName: string;
  passportNumber: string;
  nationality: string;
  didNumber: string; // e-DiD Pan-African Identity
  email: string;
  phone: string;
  currency: string; // KES, NGN, ZAR, GHS, UGX, USD, EUR
  language: string; // English, Swahili, Amharic, Yoruba, Zulu, French
  loyaltyPoints: number;
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  mobileMoneyBalance: {
    mpesa: number;
    mtnMomo: number;
    orangeMoney: number;
    airtelMoney: number;
  };
  installmentPlans: InstallmentPlan[];
}

export interface InstallmentPlan {
  id: string;
  title: string;
  totalAmount: number;
  paidAmount: number;
  installmentsCount: number;
  installmentsPaid: number;
  nextDueDate: string;
  type: 'SaveNowTravelLater' | 'TravelNowPayLater';
}

export interface Flight {
  id: string;
  flightNumber: string;
  airline: string;
  airlineCode: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  status: 'On Time' | 'Delayed' | 'Cancelled' | 'Boarding';
  delayPrediction: {
    probability: number; // percentage
    reason?: string;
  };
  cargoCapacityKg: number;
  cargoBookedKg: number;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  country: string;
  rating: number;
  pricePerNight: number;
  image: string;
  amenities: string[];
  totalRooms: number;
  availableRooms: number;
}

export interface TourPackage {
  id: string;
  title: string;
  location: string;
  durationDays: number;
  price: number;
  rating: number;
  image: string;
  highlights: string[];
}

export interface CargoBid {
  id: string;
  flightId: string;
  flightNumber: string;
  route: string;
  companyName: string;
  weightKg: number;
  bidAmountUsd: number;
  status: 'Pending' | 'Accepted' | 'Declined';
  timestamp: string;
}

export interface IoTTelemetry {
  id: string;
  aircraftId: string;
  aircraftType: string;
  airline: string;
  engineCycles: number;
  vibrationLevelMmS: number; // abnormal if > 5.0
  exhaustGasTempC: number; // abnormal if > 950
  oilPressurePsi: number; // abnormal if < 30 or > 100
  maintenanceStatus: 'Normal' | 'Advisory' | 'Urgent Maintenance Required';
  predictedFailureComponent?: string;
  daysToFailurePrediction?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  agentRole: 'travel' | 'support' | 'logistics' | 'finance' | 'operations';
  text: string;
  timestamp: string;
  suggestions?: string[];
}

export interface OperationalMetrics {
  delayPredictionsCount: number;
  activeeVTOLRoutes: number;
  airportCongestion: {
    [airportCode: string]: 'Low' | 'Medium' | 'High' | 'Severe';
  };
  routesOptimizedCount: number;
  carbonSavedKg: number;
}
