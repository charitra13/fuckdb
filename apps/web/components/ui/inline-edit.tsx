"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Check, X, Edit2 } from "lucide-react"

interface InlineEditProps {
  value: string
  onSave: (value: string) => void | Promise<void>
  className?: string
  placeholder?: string
  disabled?: boolean
  showEditIcon?: boolean
  multiline?: boolean
}

export function InlineEdit({
  value,
  onSave,
  className,
  placeholder = "Click to edit",
  disabled = false,
  showEditIcon = false,
  multiline = false
}: InlineEditProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const [isSaving, setIsSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  useEffect(() => {
    setEditValue(value)
  }, [value])

  useEffect(() => {
    const ref = multiline ? textareaRef.current : inputRef.current
    if (isEditing && ref) {
      ref.focus()
      ref.select()
    }
  }, [isEditing, multiline])

  const handleSave = async () => {
    if (editValue === value) {
      setIsEditing(false)
      return
    }
    
    setIsSaving(true)
    try {
      await onSave(editValue)
      setIsEditing(false)
    } catch (error) {
      console.error("Failed to save:", error)
      setEditValue(value) // Revert on error
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditValue(value)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !multiline) {
      e.preventDefault()
      handleSave()
    } else if (e.key === "Escape") {
      handleCancel()
    } else if (e.key === "Enter" && multiline && e.metaKey) {
      e.preventDefault()
      handleSave()
    }
  }

  if (disabled && !value) {
    return (
      <span className={cn("text-muted-foreground", className)}>
        {placeholder}
      </span>
    )
  }

  if (isEditing) {
    // Calculate width based on content or placeholder
    const textToMeasure = editValue || placeholder
    const charWidth = 0.6 // Approximate character width in ch units
    const calculatedWidth = Math.max(textToMeasure.length * charWidth, placeholder.length * charWidth) + 3
    
    const sharedProps = {
      value: editValue,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setEditValue(e.target.value),
      onKeyDown: handleKeyDown,
      onBlur: () => {
        if (!isSaving) {
          handleSave()
        }
      },
      disabled: isSaving,
      placeholder,
    }
    
    return (
      <div className="inline-flex items-center gap-1">
        {multiline ? (
          <textarea
            ref={textareaRef}
            {...sharedProps}
            className={cn(
              "bg-background border border-input px-2 py-1 text-sm rounded-md",
              "focus-visible:outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:border-ring",
              "disabled:opacity-50",
              "min-h-[60px] resize-y",
              className
            )}
            style={{ width: '100%' }}
          />
        ) : (
          <input
            ref={inputRef}
            {...sharedProps}
            className={cn(
              "bg-background border border-input px-2 py-1 text-sm rounded-md",
              "focus-visible:outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:border-ring",
              "disabled:opacity-50",
              className
            )}
            style={{
              width: `${calculatedWidth}ch`,
              minWidth: `${placeholder.length * 0.6}ch`
            }}
          />
        )}
        <div className="flex gap-0.5">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="p-1 hover:bg-accent rounded-sm disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            title="Save (Enter)"
          >
            <Check className="h-3 w-3 text-success" />
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="p-1 hover:bg-accent rounded-sm disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            title="Cancel (Esc)"
          >
            <X className="h-3 w-3 text-destructive" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => !disabled && setIsEditing(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (!disabled) setIsEditing(true)
        }
      }}
      disabled={disabled}
      className={cn(
        "inline-block cursor-pointer text-left",
        "transition-colors duration-150",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-sm",
        disabled && "cursor-not-allowed opacity-60",
        !value && "text-muted-foreground italic",
        className
      )}
    >
      {value || placeholder}
      {showEditIcon && !disabled && (
        <Edit2 className="inline-block ml-1 h-3 w-3 opacity-0 group-hover:opacity-50 transition-opacity" />
      )}
    </button>
  )
}