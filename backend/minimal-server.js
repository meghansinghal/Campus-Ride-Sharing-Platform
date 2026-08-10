const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (no database needed for testing)
let rides = [
  {
    id: '1',
    driverId: 'user1',
    driverName: 'John Doe',
    origin: 'University Main Campus',
    destination: 'City Mall',
    departureTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    availableSeats: 3,
    vehicleType: 'SUV',
    notes: 'I have AC and space for luggage',
    status: 'active'
  },
  {
    id: '2',
    driverId: 'user2',
    driverName: 'Jane Smith',
    origin: 'Engineering Building',
    destination: 'Airport', 
    departureTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    availableSeats: 2,
    vehicleType: 'Sedan',
    notes: 'Going directly to airport terminal',
    status: 'active'
  }
];

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// GET all rides
app.get('/api/rides', (req, res) => {
  // Sort by soonest departure
  const sortedRides = rides
    .filter(ride => ride.status === 'active')
    .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));

  res.json({
    success: true,
    rides: sortedRides,
    count: sortedRides.length
  });
});

// GET single ride
app.get('/api/rides/:id', (req, res) => {
  const ride = rides.find(r => r.id === req.params.id);
  
  if (!ride) {
    return res.status(404).json({
      success: false,
      message: 'Ride not found'
    });
  }

  res.json({
    success: true,
    ride: ride
  });
});

// Book a ride
app.post('/api/rides/:id/book', (req, res) => {
  const ride = rides.find(r => r.id === req.params.id);
  
  if (!ride) {
    return res.status(404).json({
      success: false,
      message: 'Ride not found'
    });
  }

  if (ride.availableSeats <= 0) {
    return res.status(400).json({
      success: false, 
      message: 'No seats available'
    });
  }

  ride.availableSeats -= 1;
  
  res.json({
    success: true,
    message: 'Ride booked successfully!',
    availableSeats: ride.availableSeats
  });
});

// Create a ride
app.post('/api/rides', (req, res) => {
  const { driverId, driverName, origin, destination, departureTime, availableSeats, vehicleType, notes } = req.body;
  
  if (!driverId || !driverName || !origin || !destination || !departureTime || !availableSeats || !vehicleType) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields'
    });
  }

  const newRide = {
    id: (rides.length + 1).toString(),
    driverId,
    driverName, 
    origin,
    destination,
    departureTime,
    availableSeats: parseInt(availableSeats),
    vehicleType,
    notes: notes || '',
    status: 'active'
  };

  rides.push(newRide);

  res.status(201).json({
    success: true,
    message: 'Ride created successfully!',
    ride: newRide
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SIMPLE SERVER running on http://localhost:${PORT}`);
  console.log(`✅ Health: http://localhost:${PORT}/health`);
  console.log(`🔍 Rides: http://localhost:${PORT}/api/rides`);
});