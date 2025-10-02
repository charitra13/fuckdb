"use client"

import { useState, useEffect } from "react"
import { 
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  Input,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Checkbox,
  Label,
  Textarea
} from "@fuckdb/ui"
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Key,
  Link,
  Hash,
  Type,
  Calendar,
  ToggleLeft,
  FileText,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@fuckdb/ui"

interface Column {
  name: string
  data_type: string
  key: "PK" | "FK" | "UK" | "IX" | ""
  nullable: boolean
  default_value: string | null
  description: string | null
  length?: number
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

interface Relationship {
  id: string
  name: string | null
  source_table: string
  source_column: string
  target_table: string
  target_column: string
  relationship_type: "1:1" | "1:N" | "N:N"
  description: string | null
}

interface TableViewProps {
  table: TableDef
  relationships: Relationship[]
  onTableUpdate: (table: TableDef) => void
  onColumnSelect: (column: string) => void
  selectedColumn: string | null
}

const dataTypes = [
  { value: "bigint", label: "BigInt", icon: Hash },
  { value: "integer", label: "Integer", icon: Hash },
  { value: "smallint", label: "SmallInt", icon: Hash },
  { value: "decimal", label: "Decimal", icon: Hash },
  { value: "numeric", label: "Numeric", icon: Hash },
  { value: "real", label: "Real", icon: Hash },
  { value: "double precision", label: "Double", icon: Hash },
  { value: "varchar", label: "VarChar", icon: Type },
  { value: "char", label: "Char", icon: Type },
  { value: "text", label: "Text", icon: FileText },
  { value: "date", label: "Date", icon: Calendar },
  { value: "timestamp", label: "Timestamp", icon: Calendar },
  { value: "time", label: "Time", icon: Calendar },
  { value: "boolean", label: "Boolean", icon: ToggleLeft },
  { value: "uuid", label: "UUID", icon: Key },
  { value: "json", label: "JSON", icon: FileText },
  { value: "jsonb", label: "JSONB", icon: FileText },
]

export function TableView({
  table,
  relationships,
  onTableUpdate,
  onColumnSelect,
  selectedColumn,
}: TableViewProps) {
  const [editingColumn, setEditingColumn] = useState<string | null>(null)
  const [editingData, setEditingData] = useState<Column | null>(null)
  const [showAddColumn, setShowAddColumn] = useState(false)
  const [newColumn, setNewColumn] = useState<Partial<Column>>({
    name: "",
    data_type: "varchar",
    nullable: true,
    is_unique: false,
    is_indexed: false,
  })
  const [sortField, setSortField] = useState<keyof Column | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [editingTableName, setEditingTableName] = useState(false)
  const [tempTableName, setTempTableName] = useState(table.name)

  const sortedColumns = [...table.columns].sort((a, b) => {
    if (!sortField) return 0
    
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    if (aValue === null || aValue === undefined) return 1
    if (bValue === null || bValue === undefined) return -1
    
    const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    return sortDirection === "asc" ? comparison : -comparison
  })

  const handleSort = (field: keyof Column) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const handleEditColumn = (column: Column) => {
    setEditingColumn(column.name)
    setEditingData({ ...column })
  }

  const handleSaveColumn = () => {
    if (!editingData || !editingColumn) return

    const updatedColumns = table.columns.map(col =>
      col.name === editingColumn ? editingData : col
    )

    onTableUpdate({
      ...table,
      columns: updatedColumns,
    })

    setEditingColumn(null)
    setEditingData(null)
  }

  const handleCancelEdit = () => {
    setEditingColumn(null)
    setEditingData(null)
  }

  const handleDeleteColumn = (columnName: string) => {
    const updatedColumns = table.columns.filter(col => col.name !== columnName)
    onTableUpdate({
      ...table,
      columns: updatedColumns,
    })
  }

  const handleAddColumn = () => {
    if (!newColumn.name) return

    const column: Column = {
      name: newColumn.name,
      data_type: newColumn.data_type || "varchar",
      key: newColumn.key || "",
      nullable: newColumn.nullable !== false,
      default_value: newColumn.default_value || null,
      description: newColumn.description || null,
      length: newColumn.length,
      is_unique: newColumn.is_unique || false,
      is_indexed: newColumn.is_indexed || false,
    }

    onTableUpdate({
      ...table,
      columns: [...table.columns, column],
    })

    setNewColumn({
      name: "",
      data_type: "varchar",
      nullable: true,
      is_unique: false,
      is_indexed: false,
    })
    setShowAddColumn(false)
  }

  const handleSaveTableName = () => {
    if (tempTableName && tempTableName !== table.name) {
      onTableUpdate({
        ...table,
        name: tempTableName,
      })
    }
    setEditingTableName(false)
  }

  const getKeyBadge = (key: string) => {
    switch (key) {
      case "PK":
        return <Badge variant="default" className="bg-blue-600">PK</Badge>
      case "FK":
        return <Badge variant="secondary" className="bg-green-600 text-white">FK</Badge>
      case "UK":
        return <Badge variant="outline">UK</Badge>
      case "IX":
        return <Badge variant="outline">IX</Badge>
      default:
        return null
    }
  }

  const getTableTypeBadge = (type: string) => {
    const colors = {
      fact: "bg-blue-100 text-blue-800",
      dimension: "bg-green-100 text-green-800",
      lookup: "bg-yellow-100 text-yellow-800",
      staging: "bg-gray-100 text-gray-800",
      aggregate: "bg-purple-100 text-purple-800",
      view: "bg-pink-100 text-pink-800",
    }
    return (
      <Badge className={cn("capitalize", colors[type as keyof typeof colors])}>
        {type}
      </Badge>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Table Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            {editingTableName ? (
              <div className="flex items-center space-x-2">
                <Input
                  value={tempTableName}
                  onChange={(e) => setTempTableName(e.target.value)}
                  className="font-semibold text-lg"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTableName()
                    if (e.key === "Escape") setEditingTableName(false)
                  }}
                />
                <Button size="sm" variant="ghost" onClick={handleSaveTableName}>
                  <Save className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingTableName(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-semibold">{table.name}</h2>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setTempTableName(table.name)
                    setEditingTableName(true)
                  }}
                >
                  <Edit2 className="h-3 w-3" />
                </Button>
                {getTableTypeBadge(table.table_type)}
              </>
            )}
          </div>
          <Button
            size="sm"
            onClick={() => setShowAddColumn(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Column
          </Button>
        </div>
        {table.description && (
          <p className="text-sm text-muted-foreground">{table.description}</p>
        )}
        <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-2">
          <span>Schema: {table.schema_name}</span>
          <span>Columns: {table.columns.length}</span>
          <span>Relationships: {relationships.length}</span>
        </div>
      </div>

      {/* Columns Table */}
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead 
                className="w-[200px] cursor-pointer"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center">
                  Column Name
                  {sortField === "name" && (
                    sortDirection === "asc" ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />
                  )}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer"
                onClick={() => handleSort("data_type")}
              >
                <div className="flex items-center">
                  Data Type
                  {sortField === "data_type" && (
                    sortDirection === "asc" ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />
                  )}
                </div>
              </TableHead>
              <TableHead className="w-[80px]">Key</TableHead>
              <TableHead className="w-[80px]">Nullable</TableHead>
              <TableHead className="w-[100px]">Default</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedColumns.map((column) => (
              <TableRow
                key={column.name}
                className={cn(
                  "cursor-pointer hover:bg-muted/50",
                  selectedColumn === column.name && "bg-muted",
                  editingColumn === column.name && "bg-muted"
                )}
                onClick={() => onColumnSelect(column.name)}
              >
                {editingColumn === column.name && editingData ? (
                  <>
                    <TableCell>
                      <Input
                        value={editingData.name}
                        onChange={(e) => setEditingData({ ...editingData, name: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editingData.data_type}
                        onValueChange={(value) => setEditingData({ ...editingData, data_type: value })}
                      >
                        <SelectTrigger onClick={(e) => e.stopPropagation()}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {dataTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center">
                                <type.icon className="h-3 w-3 mr-2" />
                                {type.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editingData.key}
                        onValueChange={(value) => setEditingData({ ...editingData, key: value as any })}
                      >
                        <SelectTrigger onClick={(e) => e.stopPropagation()}>
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          <SelectItem value="PK">Primary Key</SelectItem>
                          <SelectItem value="FK">Foreign Key</SelectItem>
                          <SelectItem value="UK">Unique Key</SelectItem>
                          <SelectItem value="IX">Index</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        checked={editingData.nullable}
                        onCheckedChange={(checked) => 
                          setEditingData({ ...editingData, nullable: checked as boolean })
                        }
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editingData.default_value || ""}
                        onChange={(e) => 
                          setEditingData({ ...editingData, default_value: e.target.value || null })
                        }
                        placeholder="NULL"
                        className="w-20"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editingData.description || ""}
                        onChange={(e) => 
                          setEditingData({ ...editingData, description: e.target.value || null })
                        }
                        placeholder="Add description..."
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSaveColumn()
                          }}
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCancelEdit()
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell className="font-medium">{column.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        {column.data_type}
                        {column.length && <span className="text-xs text-muted-foreground">({column.length})</span>}
                      </div>
                    </TableCell>
                    <TableCell>{getKeyBadge(column.key)}</TableCell>
                    <TableCell>
                      <Checkbox checked={column.nullable} disabled />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {column.default_value || "NULL"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {column.description || "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleEditColumn(column)
                          }}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteColumn(column.name)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Column Dialog */}
      <Dialog open={showAddColumn} onOpenChange={setShowAddColumn}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Column</DialogTitle>
            <DialogDescription>
              Define the properties for the new column
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Column Name</Label>
              <Input
                value={newColumn.name}
                onChange={(e) => setNewColumn({ ...newColumn, name: e.target.value })}
                placeholder="column_name"
              />
            </div>
            <div>
              <Label>Data Type</Label>
              <Select
                value={newColumn.data_type}
                onValueChange={(value) => setNewColumn({ ...newColumn, data_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dataTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center">
                        <type.icon className="h-3 w-3 mr-2" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(newColumn.data_type === "varchar" || newColumn.data_type === "char") && (
              <div>
                <Label>Length</Label>
                <Input
                  type="number"
                  value={newColumn.length || ""}
                  onChange={(e) => setNewColumn({ ...newColumn, length: parseInt(e.target.value) || undefined })}
                  placeholder="255"
                />
              </div>
            )}
            <div>
              <Label>Key Type</Label>
              <Select
                value={newColumn.key || ""}
                onValueChange={(value) => setNewColumn({ ...newColumn, key: value as any })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  <SelectItem value="PK">Primary Key</SelectItem>
                  <SelectItem value="FK">Foreign Key</SelectItem>
                  <SelectItem value="UK">Unique Key</SelectItem>
                  <SelectItem value="IX">Index</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newColumn.nullable}
                onCheckedChange={(checked) => setNewColumn({ ...newColumn, nullable: checked as boolean })}
              />
              <Label>Nullable</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newColumn.is_unique}
                onCheckedChange={(checked) => setNewColumn({ ...newColumn, is_unique: checked as boolean })}
              />
              <Label>Unique</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newColumn.is_indexed}
                onCheckedChange={(checked) => setNewColumn({ ...newColumn, is_indexed: checked as boolean })}
              />
              <Label>Indexed</Label>
            </div>
            <div>
              <Label>Default Value (optional)</Label>
              <Input
                value={newColumn.default_value || ""}
                onChange={(e) => setNewColumn({ ...newColumn, default_value: e.target.value || null })}
                placeholder="NULL"
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Textarea
                value={newColumn.description || ""}
                onChange={(e) => setNewColumn({ ...newColumn, description: e.target.value || null })}
                placeholder="Column description..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddColumn(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddColumn} disabled={!newColumn.name}>
              Add Column
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}