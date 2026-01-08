import React, { useContext, useState } from 'react'
import AuthLayout2 from '../../components/layouts/AuthLayout2'
import { useNavigate } from 'react-router-dom';
import Input from '../../components/Input/Input';
import { valEmail } from '../../utils/helper';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { UserContext } from '../../context/userContext';

const AdminLogin = () => {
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
        // Use admin login API endpoint here
        const response = await axiosInstance.post(API_PATHS.ADMIN.LOGIN, {
          email,
          password,
        });
  
        const { token, admin } = response.data; // Assuming backend returns 'admin' user data
  
        if (token) {
          localStorage.setItem("token", token);
          updateUser(admin);  // Save admin info in context if desired
          navigate("/adminMain");  // Redirect admin to admin dashboard page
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
    <AuthLayout2>
      <div className='h-3/4 md:h-full flex flex-col justify-center text-center ml-10 mr-10 mb-60'>
        <h3 className='text-[42px] font-semibold text-shimmer'>
          Hey There Admin!
        </h3>
        <p className='text-xs text-[#00000033] mt-[5px] mb-10 text-shimmer'>
          Enter your credentials to log in
        </p>

        <form onSubmit={handleLogin} className='pt-10'>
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
            Psst, there are a lot of pending request!
          </p>
        </form>


      </div>
    </AuthLayout2>
  )
}

export default AdminLogin