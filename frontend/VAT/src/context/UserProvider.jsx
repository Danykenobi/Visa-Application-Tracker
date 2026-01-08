import React, { useState } from 'react';
import { UserContext } from './userContext';

const UserProvider = ({ children }) => {
    // Try to restore user from localStorage on initial render
    const [user, setUser] = useState(() => {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    });

    // Function to update user data
    const updateUser = (userData) => {
        setUser(userData);
        if (userData) {
          localStorage.setItem("user", JSON.stringify(userData));
        } else {
          localStorage.removeItem("user");
        }
    };

    // Function to clear user data (such as on logout)
    const clearUser = () => {
        setUser(null);
        localStorage.removeItem("user");
    };

    return (
        <UserContext.Provider value={{ user, updateUser, clearUser }}>
            {children}
        </UserContext.Provider>
    );
};

export default UserProvider;
