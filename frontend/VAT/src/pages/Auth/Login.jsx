import React, { useContext, useState } from 'react'
import AuthLayout from '../../components/layouts/AuthLayout'
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/Input/Input';
import { valEmail } from '../../utils/helper';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { UserContext } from '../../context/userContext';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const { updateUser } = useContext(UserContext);

  const navigate = useNavigate();

  // Handle Login Form submit
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!valEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter the password");
      return;
    }

    setError("");

    //Login API call
    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, {
        email,
        password,
      });
      const { token, user } = response.data;

      if (token) {
        localStorage.setItem("token", token);
        updateUser(user);
        navigate("/home");
      }
    } catch (error) {
      if (error.response && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <AuthLayout>
      {/* Simplified wrapper: removed fixed heights and large margins causing extra whitespace */}
      <div className='flex flex-col text-center'>
        <h3 className='text-3xl md:text-[42px] font-semibold text-shimmer'>Hello, Welcome Back!</h3>
        <p className='text-xs text-[#00000066] mt-2 mb-8'>Please enter your details to log in</p>
        <form onSubmit={handleLogin} className='w-full max-w-lg space-y-5 items-center mx-auto'>
          <Input
            value={email}
            onChange={({ target }) => setEmail(target.value)}
            label="Email Address"
            placeholder="abu@example.com"
            type="text"
          />

          <Input
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            label="Password"
            placeholder="Min 8 Characters"
            type="password"
          />

          {
            error && <p className='text-red-500 text-xs pb-2.5 text-left'>{error}</p>
          }

          <button type='submit' className='btn-primary'>LOGIN</button>

          <p className='text-[13px] text-slate-800 mt-3'>
            Don't have an account? {""} 
            <Link className='font-medium text-primary underline' to="/signup">
              Sign Up
            </Link>
            {""} or {""}
            <Link className='font-medium text-primary underline' to="/adminLogin">
              Login as Admin
            </Link>
          </p>
        </form>


      </div>
    </AuthLayout>
  )
}

export default Login;