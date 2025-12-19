"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { schemasApi } from "@/lib/api"
import { AlertCircle, CheckCircle2 } from "lucide-react"

// Schema naming rules - must match backend validation
const SCHEMA_NAME_PATTERN = /^[a-z][a-z0-9_]{0,62}$/
const RESERVED_NAMES = new Set(['public', 'pg_catalog', 'information_schema'])

interface CreateSchemaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  version: number
  existingSchemas: string[]
  onCreated?: (schemaName: string) => void
}

type ValidationState = 'idle' | 'validating' | 'valid' | 'invalid'

export function CreateSchemaDialog({
  open,
  onOpenChange,
  projectId,
  version,
  existingSchemas,
  onCreated
}: CreateSchemaDialogProps) {
  const [schemaName, setSchemaName] = useState("")
  const [description, setDescription] = useState("")
  const [validationState, setValidationState] = useState<ValidationState>('idle')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setSchemaName("")
      setDescription("")
      setValidationState('idle')
      setValidationError(null)
    }
  }, [open])

  // Client-side validation
  const validateClientSide = (name: string): { valid: boolean; error: string | null } => {
    if (!name) {
      return { valid: false, error: null }
    }
    
    if (!SCHEMA_NAME_PATTERN.test(name)) {
      return { 
        valid: false, 
        error: "Must be lowercase, start with a letter, contain only letters/numbers/underscores, max 63 chars" 
      }
    }
    
    if (RESERVED_NAMES.has(name)) {
      return { valid: false, error: `'${name}' is a reserved schema name` }
    }
    
    if (existingSchemas.includes(name)) {
      return { valid: false, error: `Schema '${name}' already exists` }
    }
    
    return { valid: true, error: null }
  }

  // Handle name change with debounced server validation
  const handleNameChange = async (value: string) => {
    const trimmed = value.toLowerCase().trim()
    setSchemaName(trimmed)
    
    // Client-side validation first
    const clientValidation = validateClientSide(trimmed)
    
    if (!trimmed) {
      setValidationState('idle')
      setValidationError(null)
      return
    }
    
    if (!clientValidation.valid) {
      setValidationState('invalid')
      setValidationError(clientValidation.error)
      return
    }
    
    // Server-side validation
    setValidationState('validating')
    setValidationError(null)
    
    try {
      const result = await schemasApi.validate(projectId, version, trimmed)
      const data = result?.data || result
      
      if (data?.valid) {
        setValidationState('valid')
        setValidationError(null)
      } else {
        setValidationState('invalid')
        setValidationError(data?.error || 'Invalid schema name')
      }
    } catch (e) {
      // On network error, rely on client-side validation
      if (clientValidation.valid) {
        setValidationState('valid')
        setValidationError(null)
      }
    }
  }

  const handleCreate = () => {
    if (validationState !== 'valid' || !schemaName) return
    
    setSubmitting(true)
    
    // Schema is created locally (pending state) - no backend call needed
    // The schema will be persisted when the first table is added
    onCreated?.(schemaName)
    onOpenChange(false)
    setSubmitting(false)
  }

  const getValidationIcon = () => {
    switch (validationState) {
      case 'validating':
        return <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      case 'valid':
        return <CheckCircle2 className="h-4 w-4 text-success" />
      case 'invalid':
        return <AlertCircle className="h-4 w-4 text-destructive" />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Schema</DialogTitle>
          <DialogDescription>
            Add a new schema to organize your tables. The schema will be created when you add your first table to it.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="schema-name">Schema Name</Label>
            <div className="relative">
              <Input
                id="schema-name"
                value={schemaName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="analytics"
                className={validationState === 'invalid' ? 'border-destructive pr-10' : 'pr-10'}
                autoFocus
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {getValidationIcon()}
              </div>
            </div>
            {validationError && (
              <p className="text-xs text-destructive">{validationError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Lowercase letters, numbers, and underscores only. Must start with a letter.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="schema-description">Description (optional)</Label>
            <Textarea
              id="schema-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tables for analytics and reporting"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreate} 
            disabled={validationState !== 'valid' || !schemaName || submitting}
          >
            {submitting ? "Creating..." : "Create Schema"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

