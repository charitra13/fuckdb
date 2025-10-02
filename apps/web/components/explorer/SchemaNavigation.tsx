"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@fuckdb/ui"
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Table,
  Database,
  MoreVertical,
} from "lucide-react"

interface Schema {
  name: string
  description: string | null
  tables: TableDef[]
  is_collapsed: boolean
}

interface TableDef {
  name: string
  schema_name: string
  table_type: "fact" | "dimension" | "lookup" | "staging" | "aggregate" | "view"
  description: string | null
  columns: any[]
}

interface SchemaNavigationProps {
  schemas: Schema[]
  selectedSchema: string
  selectedTable: string | null
  searchQuery: string
  onSchemaSelect: (schema: string) => void
  onTableSelect: (table: string) => void
  onSchemaUpdate: (schemas: Schema[]) => void
  onCreateSchema?: () => void
}

export function SchemaNavigation({
  schemas,
  selectedSchema,
  selectedTable,
  searchQuery,
  onSchemaSelect,
  onTableSelect,
  onSchemaUpdate,
  onCreateSchema,
}: SchemaNavigationProps) {
  const [collapsedSchemas, setCollapsedSchemas] = useState<Set<string>>(new Set())

  const toggleSchema = (schemaName: string) => {
    const newCollapsed = new Set(collapsedSchemas)
    if (newCollapsed.has(schemaName)) {
      newCollapsed.delete(schemaName)
    } else {
      newCollapsed.add(schemaName)
    }
    setCollapsedSchemas(newCollapsed)
  }

  const getTableTypeColor = (type: string) => {
    switch (type) {
      case "fact":
        return "text-blue-600"
      case "dimension":
        return "text-green-600"
      case "lookup":
        return "text-yellow-600"
      case "staging":
        return "text-gray-600"
      case "aggregate":
        return "text-purple-600"
      case "view":
        return "text-pink-600"
      default:
        return "text-gray-600"
    }
  }

  const getTableTypeBadge = (type: string) => {
    switch (type) {
      case "fact":
        return "F"
      case "dimension":
        return "D"
      case "lookup":
        return "L"
      case "staging":
        return "S"
      case "aggregate":
        return "A"
      case "view":
        return "V"
      default:
        return "?"
    }
  }

  // Filter tables based on search query
  const filterTables = (tables: TableDef[]) => {
    if (!searchQuery) return tables
    return tables.filter(table =>
      table.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }

  return (
    <div className="py-2">
      {schemas.map((schema) => {
        const isCollapsed = collapsedSchemas.has(schema.name)
        const filteredTables = filterTables(schema.tables)
        const hasVisibleTables = filteredTables.length > 0

        if (searchQuery && !hasVisibleTables) {
          return null // Hide schema if no tables match search
        }

        return (
          <div key={schema.name} className="mb-1">
            {/* Schema Header */}
            <div
              className={cn(
                "flex items-center justify-between px-2 py-1.5 hover:bg-muted/50 cursor-pointer rounded-sm",
                selectedSchema === schema.name && "bg-muted"
              )}
              onClick={() => {
                onSchemaSelect(schema.name)
                toggleSchema(schema.name)
              }}
            >
              <div className="flex items-center space-x-1 flex-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleSchema(schema.name)
                  }}
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </Button>
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{schema.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({filteredTables.length})
                </span>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Plus className="h-3 w-3 mr-2" />
                    Add Table
                  </DropdownMenuItem>
                  <DropdownMenuItem>Rename Schema</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">
                    Delete Schema
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Tables */}
            {!isCollapsed && (
              <div className="ml-4">
                {filteredTables.map((table) => (
                  <div
                    key={table.name}
                    className={cn(
                      "flex items-center space-x-2 px-2 py-1.5 hover:bg-muted/50 cursor-pointer rounded-sm",
                      selectedTable === table.name && "bg-muted"
                    )}
                    onClick={() => onTableSelect(table.name)}
                  >
                    <div
                      className={cn(
                        "w-4 h-4 rounded text-xs font-bold flex items-center justify-center",
                        getTableTypeColor(table.table_type),
                        "bg-current/10"
                      )}
                    >
                      <span className="text-current opacity-80">
                        {getTableTypeBadge(table.table_type)}
                      </span>
                    </div>
                    <Table className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm flex-1">{table.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {table.columns?.length || 0}
                    </span>
                  </div>
                ))}
                {filteredTables.length === 0 && searchQuery && (
                  <div className="px-2 py-2 text-xs text-muted-foreground">
                    No tables found
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
      
      {schemas.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No schemas defined</p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-2"
            onClick={onCreateSchema}
          >
            <Plus className="h-3 w-3 mr-1" />
            Create Schema
          </Button>
        </div>
      )}
    </div>
  )
}