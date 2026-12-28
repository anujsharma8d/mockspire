import React from 'react'
import logo from "../assets/logo.svg";

const Logo = ({ className = "w-15" }) => {
  return (
    <div className='flex items-center font-bold'>
      <img
        src={logo}
        alt='Mockspire'
        className={className}
        />
    </div>
  )
}

export default Logo
