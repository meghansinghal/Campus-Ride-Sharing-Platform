const request = require("supertest");
const jwt = require('jsonwebtoken'); 
const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');

// Mock bcrypt
jest.mock('bcryptjs', () => ({ 
    hash: jest.fn().mockResolvedValue('hashed_test_password'), 
    compare: jest.fn().mockResolvedValue(true)
}));
jest.mock('jsonwebtoken', () => ({ 
    sign: jest.fn().mockReturnValue('mock_jwt_token') 
}));

const app = require('../../src/app');
const User = require("../../src/models/User");

describe('Auth Integration Tests', () => {

    // EMAILS FIXED HERE ↓↓↓↓↓
    const mockUserData = {
        university_email: 'test.student@student.university.edu',
        password: 'SecurePass123A',
        full_name: 'Test User',
        phone_number: '+1234567890',
        university_id: '12345ABC'
    };

    const sequelize = User.sequelize;

    beforeAll(async () => {
        await sequelize.sync({ force: true });
    });
    
    afterEach(async () => {
        await User.destroy({ where: {}, truncate: true });
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user successfully (201)', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send(mockUserData)
                .expect(201);

            const createdUser = await User.findOne({ 
                where: { university_email: mockUserData.university_email }
            });

            expect(createdUser).toBeDefined();
            expect(response.body.message).toBe('User registered successfully');
        });

        it('should return 400 if user already exists', async () => {
            await User.create({ 
                ...mockUserData, 
                password_hash: 'prehashed_password_bypass' 
            }, { individualHooks: false });

            const response = await request(app)
                .post('/api/auth/register')
                .send(mockUserData)
                .expect(400);

            expect(response.body.error).toBe('User already exists with this email'); 
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await User.create({
                ...mockUserData,
                university_email: 'login.student@student.university.edu', 
                password_hash: 'PasswordToHash',
            });
        });

        it('should successfully log in with correct credentials (200)', async () => {
            bcrypt.compare.mockResolvedValue(true);

            const response = await request(app)
                .post('/api/auth/login')
                .send({ 
                    university_email: 'login.student@student.university.edu',
                    password: 'PasswordToHash'
                })
                .expect(200);

            expect(response.body.message).toBe('Login successful');
        });

        it('should return 401 for incorrect password', async () => {
            bcrypt.compare.mockResolvedValue(false);

            const response = await request(app)
                .post('/api/auth/login')
                .send({ 
                    university_email: 'login.student@student.university.edu',
                    password: 'WrongPassword'
                })
                .expect(401);

            expect(response.body.error).toBe('Invalid credentials');
        });
    });
});
