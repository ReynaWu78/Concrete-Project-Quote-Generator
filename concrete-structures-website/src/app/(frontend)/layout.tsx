import React from 'react'
import './styles.css'
import { Toaster } from 'sonner'

export const metadata = {
  description: 'A calculator for concrete structures.',
  title: 'Concrete Structures',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  )
}
