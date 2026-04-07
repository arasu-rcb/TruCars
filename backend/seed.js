const dotenv = require('dotenv');
const mongoose = require('mongoose');

const RTO = require('./models/RTO');
const CarModel = require('./models/CarModel');
const User = require('./models/User');

dotenv.config();

const rtoData = [
  { state: 'Maharashtra', district: 'Mumbai', rtoCode: 'MH01', officeName: 'Mumbai RTO', area: 'Mumbai City' },
  { state: 'Maharashtra', district: 'Pune', rtoCode: 'MH12', officeName: 'Pune RTO', area: 'Pune City' },
  { state: 'Karnataka', district: 'Bangalore', rtoCode: 'KA01', officeName: 'Bangalore RTO', area: 'Bangalore City' },
  { state: 'Delhi', district: 'Delhi', rtoCode: 'DL01', officeName: 'Delhi RTO', area: 'Central Delhi' }
];

const carModelsData = [
  { brand: 'Maruti Suzuki', model: 'Swift', year: 2023, variant: 'VXI', fuelType: 'Petrol', transmission: 'Manual', bodyType: 'Hatchback' },
  { brand: 'Maruti Suzuki', model: 'Baleno', year: 2023, variant: 'Alpha', fuelType: 'Petrol', transmission: 'Automatic', bodyType: 'Hatchback' },
  { brand: 'Hyundai', model: 'Creta', year: 2024, variant: 'SX', fuelType: 'Diesel', transmission: 'Automatic', bodyType: 'SUV' },
  { brand: 'Tata', model: 'Nexon', year: 2024, variant: 'Fearless', fuelType: 'Petrol', transmission: 'Manual', bodyType: 'SUV' },
  { brand: 'Mahindra', model: 'XUV700', year: 2024, variant: 'AX7', fuelType: 'Diesel', transmission: 'Automatic', bodyType: 'SUV' }
];

const seedDatabase = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is required to run seed');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding');

    await Promise.all([
      RTO.deleteMany({}),
      CarModel.deleteMany({}),
    ]);

    await RTO.insertMany(rtoData);
    await CarModel.insertMany(carModelsData);

    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@trucars.com';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'TruCars Admin',
        email: adminEmail,
        password: adminPassword,
        phone: '9999999999',
        address: 'TruCars HQ',
        role: 'admin',
      });
    }

    console.log('Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
