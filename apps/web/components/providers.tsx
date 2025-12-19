'use client'

import { ThemeProvider } from '@/components/theme-provider'
import { ConfirmationProvider } from '@/components/ui/confirmation-dialog'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ConfirmationProvider>{children}</ConfirmationProvider>
    </ThemeProvider>
  )
}

