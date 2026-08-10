/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import LoginForm from "../../src/components/auth/LoginForm";
import RegisterForm from "../../src/components/auth/RegisterForm";

// Load Mocks
import { mockAuthHook, mockUser } from "../test-mocks";

// Mock Auth Context locally to control login/register functions
jest.mock("@/context/AuthContext", () => ({ 
    useAuth: jest.fn(), 
    AuthProvider: ({ children }) => <div>{children}</div> // Keep provider wrapper simple
}));
const useAuth = require("@/context/AuthContext").useAuth;


describe("Auth Forms Integration Tests", () => {
    
    beforeEach(() => {
        jest.clearAllMocks();
        // Set the mock implementation for the entire test block
        useAuth.mockImplementation(() => mockAuthHook(false)); 
    });

    describe("LoginForm.jsx", () => {
        it("1. Calls login function with correct payload on submit", async () => {
            const mockLogin = jest.fn().mockResolvedValue({});
            useAuth.mockImplementation(() => ({ ...mockAuthHook(false), login: mockLogin }));

            render(<LoginForm />);
            
            fireEvent.change(screen.getByPlaceholderText(/university email/i), { target: { value: "test@uni.edu" } });
            fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), { target: { value: "password123" } });
            
            fireEvent.click(screen.getByRole("button", { name: /login/i }));
            
            await waitFor(() => {
                expect(mockLogin).toHaveBeenCalledWith({
                    university_email: "test@uni.edu",
                    password: "password123",
                });
            });
        });
    });

    describe("RegisterForm.jsx", () => {
        it("2. Calls register function with mapped backend fields on submit", async () => {
            const mockRegister = jest.fn().mockResolvedValue({});
            useAuth.mockImplementation(() => ({ ...mockAuthHook(false), register: mockRegister }));

            render(<RegisterForm />);
            
            fireEvent.change(screen.getByPlaceholderText(/your SRN/i), { target: { value: "PES001" } });
            fireEvent.change(screen.getByPlaceholderText(/your name/i), { target: { value: "Test User" } });
            fireEvent.change(screen.getByPlaceholderText(/university email/i), { target: { value: "test@uni.edu" } });
            fireEvent.change(screen.getByPlaceholderText(/contact number/i), { target: { value: "1234567890" } });
            fireEvent.change(screen.getByPlaceholderText(/Enter password/i), { target: { value: "Password123" } });
            
            fireEvent.click(screen.getByRole("button", { name: /Register/i }));
            
            await waitFor(() => {
                expect(mockRegister).toHaveBeenCalledWith({
                    university_id: "PES001",
                    full_name: "Test User",
                    university_email: "test@uni.edu",
                    phone_number: "1234567890",
                    password: "Password123",
                });
            });
        });
    });
});