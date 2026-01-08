import React, { useState, useRef, useEffect } from 'react';
import { FaChevronDown } from "react-icons/fa6";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

const Input = ({value, onChange, placeholder, label, type, options}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Click outside closes dropdown
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  if (options && Array.isArray(options)) {
    // Custom dropdown mode
    return (
      <div>
        <label className='text-[13px] text-slate-800 text-left'>{label}</label>
        <div className='relative input-box' ref={dropdownRef}>
          <div
            className={`w-full bg-transparent outline-none py-2 px-3 flex items-center justify-between cursor-pointer rounded`}
            onClick={() => setDropdownOpen(v => !v)}
          >
            <span>{value || placeholder || 'Select...'}</span>
            <FaChevronDown className="ml-2 text-gray-400" />
          </div>
          {dropdownOpen && (
            <ul className="absolute left-0 z-10 w-full mt-2 bg-white border border-gray-200 rounded shadow-lg max-h-44 overflow-y-auto">
              {options.map(opt => (
                <li
                  key={opt}
                  className={`px-4 py-2 cursor-pointer hover:bg-blue-100 text-gray-900 ${value === opt ? "font-semibold text-blue-700 bg-blue-50" : ""}`}
                  onClick={() => {
                    onChange(opt);
                    setDropdownOpen(false);
                  }}
                >
                  {opt}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // Normal input mode
  return (
    <div>
      <label className='text-[13px] text-slate-800 text-left'>
        {label}
      </label>
      <div className='input-box'>
        <input
          type={type}
          placeholder={placeholder}
          className='w-full bg-transparent outline-none'
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
};

export default Input;
