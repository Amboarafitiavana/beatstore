import React from 'react'
import logo from '../assets/logo.svg'

export default function Home() {
  return (
    <div className='bg-amber-200'>
      <h1 className='text-2xl font-bold'>Welcome to the Home Page</h1>
      <p className='mt-2'>This is where the main content will go.</p>
      <img src={logo} alt="Logo" className='mt-4' />


    </div>
  )
}
