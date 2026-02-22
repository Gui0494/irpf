import React from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner' // Requires npm install sonner

export default function App() {
  return (
    <>
      <Outlet />
      <Toaster position="top-right" richColors />
    </>
  )
}
