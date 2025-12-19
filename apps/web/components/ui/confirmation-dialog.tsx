'use client'

import * as React from 'react'
import { AlertTriangle, Info } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Types for confirmation options
export interface ConfirmationOptions {
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'destructive' | 'info'
  showCancel?: boolean
}

interface ConfirmationState extends ConfirmationOptions {
  isOpen: boolean
  resolve: ((value: boolean) => void) | null
}

// Context for the confirmation dialog
interface ConfirmationContextType {
  confirm: (options: ConfirmationOptions) => Promise<boolean>
  alert: (options: Omit<ConfirmationOptions, 'cancelText' | 'showCancel'>) => Promise<void>
}

const ConfirmationContext = React.createContext<ConfirmationContextType | null>(null)

// Hook to use the confirmation dialog
export function useConfirmation() {
  const context = React.useContext(ConfirmationContext)
  if (!context) {
    throw new Error('useConfirmation must be used within a ConfirmationProvider')
  }
  return context
}

// Provider component
export function ConfirmationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<ConfirmationState>({
    isOpen: false,
    title: '',
    description: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'default',
    showCancel: true,
    resolve: null,
  })

  const confirm = React.useCallback((options: ConfirmationOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        title: options.title,
        description: options.description,
        confirmText: options.confirmText ?? 'Confirm',
        cancelText: options.cancelText ?? 'Cancel',
        variant: options.variant ?? 'default',
        showCancel: options.showCancel ?? true,
        resolve,
      })
    })
  }, [])

  const alert = React.useCallback(
    (options: Omit<ConfirmationOptions, 'cancelText' | 'showCancel'>): Promise<void> => {
      return new Promise((resolve) => {
        setState({
          isOpen: true,
          title: options.title,
          description: options.description,
          confirmText: options.confirmText ?? 'OK',
          cancelText: 'Cancel',
          variant: options.variant ?? 'info',
          showCancel: false,
          resolve: () => resolve(),
        })
      })
    },
    []
  )

  const handleConfirm = React.useCallback(() => {
    state.resolve?.(true)
    setState((prev) => ({ ...prev, isOpen: false, resolve: null }))
  }, [state.resolve])

  const handleCancel = React.useCallback(() => {
    state.resolve?.(false)
    setState((prev) => ({ ...prev, isOpen: false, resolve: null }))
  }, [state.resolve])

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      if (!open) {
        handleCancel()
      }
    },
    [handleCancel]
  )

  const getIcon = () => {
    switch (state.variant) {
      case 'destructive':
        return <AlertTriangle className="h-5 w-5 text-destructive" />
      case 'info':
        return <Info className="h-5 w-5 text-info" />
      default:
        return null
    }
  }

  const getActionButtonClass = () => {
    switch (state.variant) {
      case 'destructive':
        return buttonVariants({ variant: 'destructive' })
      default:
        return buttonVariants({ variant: 'default' })
    }
  }

  return (
    <ConfirmationContext.Provider value={{ confirm, alert }}>
      {children}
      <AlertDialog open={state.isOpen} onOpenChange={handleOpenChange}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <div className="flex items-start gap-3">
              {getIcon()}
              <div className="flex-1 space-y-2">
                <AlertDialogTitle>{state.title}</AlertDialogTitle>
                <AlertDialogDescription>{state.description}</AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {state.showCancel && (
              <AlertDialogCancel onClick={handleCancel}>
                {state.cancelText}
              </AlertDialogCancel>
            )}
            <AlertDialogAction
              onClick={handleConfirm}
              className={cn(getActionButtonClass())}
            >
              {state.confirmText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmationContext.Provider>
  )
}

