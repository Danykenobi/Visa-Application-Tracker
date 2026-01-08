import React, { useContext, useState } from 'react'
import AuthLayout2 from '../../components/layouts/AuthLayout2'
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/Input/Input';
import { valEmail } from '../../utils/helper';
import ProfilePhotoSelector from '../../components/Input/ProfilePhotoSelector';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { UserContext } from '../../context/userContext';
import uploadImage from '../../utils/uploadImage';


const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullname] = useState("");

  const [error, setError] = useState(null);

  const { updateUser } = useContext(UserContext);

  const navigate = useNavigate();

  //Handle Sign Up Form Submission
  const handleSignUp = async (e) => {
    e.preventDefault();

    let profileImageUrl = "";

    if (!fullName) {
      setError("Please enter your full name");
      return;
    }

    if (!valEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter the password");
      return;
    }

    setError("");

    // SignUp API Call
    try {

      // Upload Image if present
      if (profilePic) {
        const imgUploadRes = await uploadImage(profilePic);
        profileImageUrl = imgUploadRes.imageUrl || "";
      };

      const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        fullName,
        email,
        password,
        profileImageUrl,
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
  };


  return (
    <AuthLayout2>
      <div className='lg:w-[80%] h-3/4 md:h-full flex flex-col justify-center text-center ml-24 mb-60'>
        <h3 className='text-[42px] font-semibold text-shimmer'>
          Create an Account
        </h3>
        <p className='text-xs text-[#00000033] mt-[5px] mb-10 text-shimmer'>
          Please fill in all required fields to create an account.
        </p>

        <form onSubmit={handleSignUp}>

          <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />

          <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
            <Input
              value={fullName}
              onChange={({ target }) => setFullname(target.value)}
              label="Full Name"
              placeholder="Mohamad Abu Bin Ali"
              type="text"
            />
            <Input
              value={email}
              onChange={({ target }) => setEmail(target.value)}
              label="Email Address"
              placeholder="abu@example.com"
              type="text"
            />

            <div className='col-span-2'>
              <Input
                value={password}
                onChange={({ target }) => setPassword(target.value)}
                label="Password"
                placeholder="Min 8 Characters"
                type="password"
              />
            </div>
            
          </div>

          {
            error && <p className='text-red-500 text-xs pb-2.5 text-left'>{error}</p>
          }

          <button type='submit' className='btn-primary'>SIGN UP</button>

          <p className='text-[13px] text-slate-800 mt-3'>
            Already have an account? {""} 
            <Link className='font-medium text-primary underline' to="/login">
              Login
            </Link>
          </p>
        </form>

      </div>
    </AuthLayout2>
  )
}

export default SignUp;