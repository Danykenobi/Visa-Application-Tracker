import React from 'react'
import { Toaster } from 'react-hot-toast';

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import Home from "./pages/Dashboard/Home";
import VisaInfo from "./pages/Dashboard/VisaInfo";
import VisaRequest from "./pages/Dashboard/VisaRequest";
import CreateRequest from "./pages/Dashboard/CreateRequest";
import ViewVisaRequest from "./pages/Dashboard/ViewVisaRequest";
import AdminLogin from "./pages/Auth/adminLogin";
import AdminMain from "./pages/Dashboard/AdminMain";
import AdminSettings from "./pages/Dashboard/AdminSettings";
import AdminAnalytics from "./pages/Dashboard/AdminAnalytics";
import UserProvider from './context/UserProvider';


const App = () => {
  return (
    <UserProvider>
      <div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#363636',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <Router>
          <Routes>
            <Route path='/' element={<Root />} />
            <Route path='/login' exact element={<Login />} />
            <Route path='/signUp' exact element={<SignUp />} />
            <Route path='/home' exact element={<Home />} />
            <Route path='/visaInfo' exact element={<VisaInfo />} />
            <Route path='/visaRequest' exact element={<VisaRequest />} />
            <Route path='/createRequest' exact element={<CreateRequest />} />
            <Route path='/viewVisaRequest' exact element={<ViewVisaRequest />} />
            <Route path='/adminLogin' exact element={<AdminLogin />} />
            <Route path='/adminMain' exact element={<AdminMain />} />
            <Route path='/adminSettings' exact element={<AdminSettings />} />
            <Route path='/adminAnalytics' exact element={<AdminAnalytics />} />
          </Routes>
        </Router>
      </div>
    </UserProvider>
  )
}

export default App;

const Root = () => {
  // Check if token exist in localStorage
  const isAuthenticated = !!localStorage.getItem("token");

  // Redirect to dashboard if authenticated, otherwise to login
  return isAuthenticated ? (
    <Navigate to="/home" />
  ) : (
    <Navigate to="/login" />
  );

  //When the app starts, check if a login token exists.
  //If yes, send the user to the dashboard.
  //If not, send them to the login page.
};