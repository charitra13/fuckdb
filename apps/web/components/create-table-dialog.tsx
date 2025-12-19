"use client"

import { useMemo, useState, useEffect } from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import type { Schema } from "@/lib/api"
import { tablesApi, schemasApi } from "@/lib/api"
import { AlertCircle, CheckCircle2, Plus } from "lucide-react"

// Schema naming rules - must match backend validation
const SCHEMA_NAME_PATTERN = /^[a-z][a-z0-9_]{0,62}$/
const RESERVED_NAMES = new Set(['public', 'pg_catalog', 'information_schema'])

const NEW_SCHEMA_VALUE = "__new_schema__"

interface ColumnDraft {
  name: string
  type: string
  isPK?: boolean
  isFK?: boolean
  isNullable?: boolean
  description?: string
}

interface CreateTableDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  version: number
  schemas: Record<string, Schema>
  onCreated?: () => void
}

type ValidationState = 'idle' | 'validating' | 'valid' | 'invalid'

export function CreateTableDialog({ open, onOpenChange, projectId, version, schemas, onCreated }: CreateTableDialogProps) {
  const schemaNames = useMemo(() => Object.keys(schemas), [schemas])
  const [selectedSchema, setSelectedSchema] = useState(schemaNames[0] || "public")
  const [isCreatingNewSchema, setIsCreatingNewSchema] = useState(false)
  const [newSchemaName, setNewSchemaName] = useState("")
  const [schemaValidationState, setSchemaValidationState] = useState<ValidationState>('idle')
  const [schemaValidationError, setSchemaValidationError] = useState<string | null>(null)
  
  const [tableName, setTableName] = useState("")
  const [tableType, setTableType] = useState("dimension")
  const [description, setDescription] = useState("")
  const [columns, setColumns] = useState<ColumnDraft[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Get the effective schema name (either selected or new)
  const effectiveSchemaName = isCreatingNewSchema ? newSchemaName : selectedSchema

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      // Set default schema when opening
      if (schemaNames.length > 0 && !schemaNames.includes(selectedSchema)) {
        setSelectedSchema(schemaNames[0])
      }
    } else {
      // Reset new schema state when closing
      setIsCreatingNewSchema(false)
      setNewSchemaName("")
      setSchemaValidationState('idle')
      setSchemaValidationError(null)
      setTableName("")
      setDescription("")
      setColumns([])
      setError(null)
    }
  }, [open, schemaNames, selectedSchema])

  // Client-side schema validation
  const validateSchemaClientSide = (name: string): { valid: boolean; error: string | null } => {
    if (!name) {
      return { valid: false, error: null }
    }
    
    if (!SCHEMA_NAME_PATTERN.test(name)) {
      return { 
        valid: false, 
        error: "Lowercase letters, numbers, underscores. Start with letter." 
      }
    }
    
    if (RESERVED_NAMES.has(name)) {
      return { valid: false, error: `'${name}' is reserved` }
    }
    
    if (schemaNames.includes(name)) {
      return { valid: false, error: `Schema '${name}' already exists` }
    }
    
    return { valid: true, error: null }
  }

  // Handle new schema name change with validation
  const handleNewSchemaNameChange = async (value: string) => {
    const trimmed = value.toLowerCase().trim()
    setNewSchemaName(trimmed)
    
    if (!trimmed) {
      setSchemaValidationState('idle')
      setSchemaValidationError(null)
      return
    }
    
    const clientValidation = validateSchemaClientSide(trimmed)
    
    if (!clientValidation.valid) {
      setSchemaValidationState('invalid')
      setSchemaValidationError(clientValidation.error)
      return
    }
    
    // Server-side validation
    setSchemaValidationState('validating')
    setSchemaValidationError(null)
    
    try {
      const result = await schemasApi.validate(projectId, version, trimmed)
      const data = result?.data || result
      
      if (data?.valid) {
        setSchemaValidationState('valid')
        setSchemaValidationError(null)
      } else {
        setSchemaValidationState('invalid')
        setSchemaValidationError(data?.error || 'Invalid schema name')
      }
    } catch {
      // On network error, rely on client-side validation
      if (clientValidation.valid) {
        setSchemaValidationState('valid')
        setSchemaValidationError(null)
      }
    }
  }

  // Handle schema selection
  const handleSchemaChange = (value: string) => {
    if (value === NEW_SCHEMA_VALUE) {
      setIsCreatingNewSchema(true)
      setNewSchemaName("")
      setSchemaValidationState('idle')
      setSchemaValidationError(null)
    } else {
      setIsCreatingNewSchema(false)
      setSelectedSchema(value)
    }
  }

  const addColumn = () => setColumns((prev) => [...prev, { name: "", type: "text", isNullable: true }])
  const updateColumn = (idx: number, patch: Partial<ColumnDraft>) =>
    setColumns((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)))
  const removeColumn = (idx: number) => setColumns((prev) => prev.filter((_, i) => i !== idx))

  const handleCreate = async () => {
    try {
      setSubmitting(true)
      setError(null)
      const payload = {
        name: tableName.trim(),
        schema_name: effectiveSchemaName,
        table_type: tableType,
        description: description.trim() || undefined,
        columns: columns.map((c) => ({
          name: c.name.trim(),
          data_type: c.type.trim(),
          key: c.isPK ? "PK" : c.isFK ? "FK" : undefined,
          nullable: c.isNullable !== false,
          description: c.description?.trim() || undefined,
        })),
      }
      await tablesApi.create(projectId, version, payload)
      onOpenChange(false)
      onCreated?.()
    } catch (e) {
      const msg = typeof e === 'object' && e && 'message' in e ? String((e as { message?: unknown }).message) : 'Failed to create table'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const getSchemaValidationIcon = () => {
    switch (schemaValidationState) {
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

  // Determine if create button should be disabled
  const isCreateDisabled = 
    !effectiveSchemaName || 
    !tableName.trim() || 
    submitting ||
    (isCreatingNewSchema && schemaValidationState !== 'valid')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Create Table</DialogTitle>
          <DialogDescription>Add a new table to the selected schema</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Schema</Label>
              {isCreatingNewSchema ? (
                <div className="space-y-1">
                  <div className="relative">
                    <Input
                      value={newSchemaName}
                      onChange={(e) => handleNewSchemaNameChange(e.target.value)}
                      placeholder="new_schema_name"
                      className={schemaValidationState === 'invalid' ? 'border-destructive pr-10' : 'pr-10'}
                      autoFocus
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {getSchemaValidationIcon()}
                    </div>
                  </div>
                  {schemaValidationError && (
                    <p className="text-xs text-destructive">{schemaValidationError}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewSchema(false)}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    ← Select existing schema
                  </button>
                </div>
              ) : (
                <Select value={selectedSchema} onValueChange={handleSchemaChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select schema" />
                  </SelectTrigger>
                  <SelectContent>
                    {schemaNames.map((n) => (
                      <SelectItem key={n} value={n}>
                        {n}
                      </SelectItem>
                    ))}
                    <SelectItem value={NEW_SCHEMA_VALUE} className="text-primary">
                      <span className="flex items-center gap-1">
                        <Plus className="h-3 w-3" />
                        Create new schema...
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label>Table name</Label>
              <Input value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="Dim_Customer" />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={tableType} onValueChange={setTableType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fact">fact</SelectItem>
                  <SelectItem value="dimension">dimension</SelectItem>
                  <SelectItem value="bridge">bridge</SelectItem>
                  <SelectItem value="staging">staging</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Columns</Label>
              <Button size="sm" variant="outline" onClick={addColumn}>
                Add Column
              </Button>
            </div>
            <div className="space-y-3">
              {columns.map((c, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <div className="col-span-3">
                    <Input value={c.name} onChange={(e) => updateColumn(i, { name: e.target.value })} placeholder="name" />
                  </div>
                  <div className="col-span-3">
                    <Input value={c.type} onChange={(e) => updateColumn(i, { type: e.target.value })} placeholder="varchar(255)" />
                  </div>
                  <div className="col-span-2 flex items-center gap-2">
                    <Checkbox checked={!!c.isPK} onCheckedChange={(v) => updateColumn(i, { isPK: v === true, isFK: v === true ? false : c.isFK })} />
                    <span className="text-xs">PK</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-2">
                    <Checkbox checked={!!c.isFK} onCheckedChange={(v) => updateColumn(i, { isFK: v === true, isPK: v === true ? false : c.isPK })} />
                    <span className="text-xs">FK</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-2">
                    <Checkbox checked={c.isNullable !== false} onCheckedChange={(v) => updateColumn(i, { isNullable: v === true })} />
                    <span className="text-xs">Nullable</span>
                  </div>
                  <div className="col-span-9">
                    <Textarea value={c.description || ""} onChange={(e) => updateColumn(i, { description: e.target.value })} placeholder="Description" rows={2} />
                  </div>
                  <div className="col-span-3 flex items-end justify-end">
                    <Button size="sm" variant="destructive" onClick={() => removeColumn(i)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <div className="flex-1 text-left">{error && <p className="text-sm text-destructive-foreground">{error}</p>}</div>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isCreateDisabled}>
            {submitting ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
