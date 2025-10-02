"use client"

import { useState, useEffect } from "react"
import { 
  Label, 
  Input, 
  Textarea, 
  Button, 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue, 
  Checkbox, 
  Badge, 
  Separator, 
  ScrollArea 
} from "@fuckdb/ui"
import {
  Table2,
  Columns,
  Key,
  Hash,
  Type,
  Calendar,
  ToggleLeft,
  FileText,
  Link,
  Settings,
  Database,
  Info,
  Save,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Column {
  name: string
  data_type: string
  key: "PK" | "FK" | "UK" | "IX" | ""
  nullable: boolean
  default_value: string | null
  description: string | null
  length?: number
  precision?: number
  scale?: number
  is_unique: boolean
  is_indexed: boolean
  foreign_key_table?: string | null
  foreign_key_column?: string | null
}

interface TableDef {
  name: string
  schema_name: string
  table_type: "fact" | "dimension" | "lookup" | "staging" | "aggregate" | "view"
  description: string | null
  columns: Column[]
}

interface PropertiesPanelProps {
  selectedTable: TableDef | null
  selectedColumn: Column | null
  onPropertyUpdate: (updates: any) => void
}

const tableTypes = [
  { value: "fact", label: "Fact Table", description: "Contains measurable, quantitative data" },
  { value: "dimension", label: "Dimension Table", description: "Contains descriptive attributes" },
  { value: "lookup", label: "Lookup Table", description: "Reference data for code values" },
  { value: "staging", label: "Staging Table", description: "Temporary data for ETL processing" },
  { value: "aggregate", label: "Aggregate Table", description: "Pre-calculated summary data" },
  { value: "view", label: "View", description: "Virtual table based on SQL query" },
]

const dataTypes = [
  { value: "bigint", label: "BigInt", icon: Hash, description: "8-byte integer" },
  { value: "integer", label: "Integer", icon: Hash, description: "4-byte integer" },
  { value: "smallint", label: "SmallInt", icon: Hash, description: "2-byte integer" },
  { value: "decimal", label: "Decimal", icon: Hash, description: "Exact numeric with precision" },
  { value: "numeric", label: "Numeric", icon: Hash, description: "Exact numeric with precision" },
  { value: "real", label: "Real", icon: Hash, description: "4-byte floating point" },
  { value: "double precision", label: "Double", icon: Hash, description: "8-byte floating point" },
  { value: "varchar", label: "VarChar", icon: Type, description: "Variable-length string" },
  { value: "char", label: "Char", icon: Type, description: "Fixed-length string" },
  { value: "text", label: "Text", icon: FileText, description: "Unlimited text" },
  { value: "date", label: "Date", icon: Calendar, description: "Calendar date" },
  { value: "timestamp", label: "Timestamp", icon: Calendar, description: "Date and time" },
  { value: "time", label: "Time", icon: Calendar, description: "Time of day" },
  { value: "boolean", label: "Boolean", icon: ToggleLeft, description: "True/False value" },
  { value: "uuid", label: "UUID", icon: Key, description: "Universally unique identifier" },
  { value: "json", label: "JSON", icon: FileText, description: "JSON text" },
  { value: "jsonb", label: "JSONB", icon: FileText, description: "Binary JSON" },
]

export function PropertiesPanel({
  selectedTable,
  selectedColumn,
  onPropertyUpdate,
}: PropertiesPanelProps) {
  const [localTable, setLocalTable] = useState<TableDef | null>(null)
  const [localColumn, setLocalColumn] = useState<Column | null>(null)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    setLocalTable(selectedTable)
    setHasChanges(false)
  }, [selectedTable])

  useEffect(() => {
    setLocalColumn(selectedColumn)
    setHasChanges(false)
  }, [selectedColumn])

  const handleTableChange = (field: keyof TableDef, value: any) => {
    if (!localTable) return
    setLocalTable({ ...localTable, [field]: value })
    setHasChanges(true)
  }

  const handleColumnChange = (field: keyof Column, value: any) => {
    if (!localColumn) return
    setLocalColumn({ ...localColumn, [field]: value })
    setHasChanges(true)
  }

  const handleSave = () => {
    if (localColumn) {
      onPropertyUpdate({ column: localColumn })
    } else if (localTable) {
      onPropertyUpdate({ table: localTable })
    }
    setHasChanges(false)
  }

  const getDataTypeIcon = (dataType: string) => {
    const type = dataTypes.find(t => t.value === dataType)
    return type?.icon || FileText
  }

  const getDataTypeDescription = (dataType: string) => {
    const type = dataTypes.find(t => t.value === dataType)
    return type?.description || ""
  }

  if (!selectedTable && !selectedColumn) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Properties</h3>
        </div>
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Select a table or column to view properties</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {selectedColumn ? (
              <>
                <Columns className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Column Properties</h3>
              </>
            ) : (
              <>
                <Table2 className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Table Properties</h3>
              </>
            )}
          </div>
          {hasChanges && (
            <Button size="sm" onClick={handleSave}>
              <Save className="h-3 w-3 mr-1" />
              Save
            </Button>
          )}
        </div>
        {selectedColumn && (
          <p className="text-sm text-muted-foreground mt-1">
            {localColumn?.name || selectedColumn.name}
          </p>
        )}
        {selectedTable && !selectedColumn && (
          <p className="text-sm text-muted-foreground mt-1">
            {localTable?.name || selectedTable.name}
          </p>
        )}
      </div>

      {/* Properties Content */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {/* Column Properties */}
          {selectedColumn && localColumn && (
            <>
              {/* Basic Properties */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center">
                  <Settings className="h-3 w-3 mr-1" />
                  Basic Properties
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Column Name</Label>
                    <Input
                      value={localColumn.name}
                      onChange={(e) => handleColumnChange("name", e.target.value)}
                      placeholder="column_name"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-xs">Data Type</Label>
                    <Select
                      value={localColumn.data_type}
                      onValueChange={(value) => handleColumnChange("data_type", value)}
                    >
                      <SelectTrigger>
                        <div className="flex items-center">
                          {(() => {
                            const Icon = getDataTypeIcon(localColumn.data_type)
                            return <Icon className="h-3 w-3 mr-2" />
                          })()}
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {dataTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center">
                              <type.icon className="h-3 w-3 mr-2" />
                              <div>
                                <div>{type.label}</div>
                                <div className="text-xs text-muted-foreground">
                                  {type.description}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getDataTypeDescription(localColumn.data_type)}
                    </p>
                  </div>

                  {(localColumn.data_type === "varchar" || localColumn.data_type === "char") && (
                    <div>
                      <Label className="text-xs">Length</Label>
                      <Input
                        type="number"
                        value={localColumn.length || ""}
                        onChange={(e) => handleColumnChange("length", parseInt(e.target.value) || undefined)}
                        placeholder="255"
                      />
                    </div>
                  )}

                  {(localColumn.data_type === "decimal" || localColumn.data_type === "numeric") && (
                    <>
                      <div>
                        <Label className="text-xs">Precision</Label>
                        <Input
                          type="number"
                          value={localColumn.precision || ""}
                          onChange={(e) => handleColumnChange("precision", parseInt(e.target.value) || undefined)}
                          placeholder="10"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Scale</Label>
                        <Input
                          type="number"
                          value={localColumn.scale || ""}
                          onChange={(e) => handleColumnChange("scale", parseInt(e.target.value) || undefined)}
                          placeholder="2"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <Label className="text-xs">Description</Label>
                    <Textarea
                      value={localColumn.description || ""}
                      onChange={(e) => handleColumnChange("description", e.target.value || null)}
                      placeholder="Describe this column..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Constraints */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center">
                  <Key className="h-3 w-3 mr-1" />
                  Constraints
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Key Type</Label>
                    <Select
                      value={localColumn.key || ""}
                      onValueChange={(value) => handleColumnChange("key", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        <SelectItem value="PK">Primary Key (PK)</SelectItem>
                        <SelectItem value="FK">Foreign Key (FK)</SelectItem>
                        <SelectItem value="UK">Unique Key (UK)</SelectItem>
                        <SelectItem value="IX">Index (IX)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {localColumn.key === "FK" && (
                    <>
                      <div>
                        <Label className="text-xs">Foreign Table</Label>
                        <Input
                          value={localColumn.foreign_key_table || ""}
                          onChange={(e) => handleColumnChange("foreign_key_table", e.target.value || null)}
                          placeholder="referenced_table"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Foreign Column</Label>
                        <Input
                          value={localColumn.foreign_key_column || ""}
                          onChange={(e) => handleColumnChange("foreign_key_column", e.target.value || null)}
                          placeholder="referenced_column"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="nullable"
                        checked={localColumn.nullable}
                        onCheckedChange={(checked) => handleColumnChange("nullable", checked)}
                      />
                      <Label htmlFor="nullable" className="text-sm">
                        Nullable
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="unique"
                        checked={localColumn.is_unique}
                        onCheckedChange={(checked) => handleColumnChange("is_unique", checked)}
                      />
                      <Label htmlFor="unique" className="text-sm">
                        Unique
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="indexed"
                        checked={localColumn.is_indexed}
                        onCheckedChange={(checked) => handleColumnChange("is_indexed", checked)}
                      />
                      <Label htmlFor="indexed" className="text-sm">
                        Indexed
                      </Label>
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs">Default Value</Label>
                    <Input
                      value={localColumn.default_value || ""}
                      onChange={(e) => handleColumnChange("default_value", e.target.value || null)}
                      placeholder="NULL"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Table Properties */}
          {selectedTable && !selectedColumn && localTable && (
            <>
              {/* Basic Properties */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center">
                  <Database className="h-3 w-3 mr-1" />
                  Basic Properties
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Table Name</Label>
                    <Input
                      value={localTable.name}
                      onChange={(e) => handleTableChange("name", e.target.value)}
                      placeholder="table_name"
                    />
                  </div>

                  <div>
                    <Label className="text-xs">Schema</Label>
                    <Input
                      value={localTable.schema_name}
                      onChange={(e) => handleTableChange("schema_name", e.target.value)}
                      placeholder="public"
                    />
                  </div>

                  <div>
                    <Label className="text-xs">Table Type</Label>
                    <Select
                      value={localTable.table_type}
                      onValueChange={(value) => handleTableChange("table_type", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {tableTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div>
                              <div>{type.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {type.description}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs">Description</Label>
                    <Textarea
                      value={localTable.description || ""}
                      onChange={(e) => handleTableChange("description", e.target.value || null)}
                      placeholder="Describe this table..."
                      rows={4}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Statistics */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center">
                  <Info className="h-3 w-3 mr-1" />
                  Statistics
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Columns</span>
                    <span className="font-medium">{localTable.columns.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Primary Keys</span>
                    <span className="font-medium">
                      {localTable.columns.filter(c => c.key === "PK").length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Foreign Keys</span>
                    <span className="font-medium">
                      {localTable.columns.filter(c => c.key === "FK").length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Indexed Columns</span>
                    <span className="font-medium">
                      {localTable.columns.filter(c => c.is_indexed).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nullable Columns</span>
                    <span className="font-medium">
                      {localTable.columns.filter(c => c.nullable).length}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Column Summary */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center">
                  <Columns className="h-3 w-3 mr-1" />
                  Column Summary
                </h4>
                <div className="space-y-1">
                  {localTable.columns.map((column) => (
                    <div
                      key={column.name}
                      className="flex items-center justify-between py-1 text-sm"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{column.name}</span>
                        {column.key && (
                          <Badge variant="outline" className="text-xs">
                            {column.key}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {column.data_type}
                        {column.length && `(${column.length})`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}