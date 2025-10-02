"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger, Button, Input, Badge, ScrollArea } from "@fuckdb/ui"
import { 
  ChevronRight, 
  ChevronDown, 
  Plus, 
  Search, 
  Table, 
  Database,
  PanelRight,
  X,
  Save,
  RefreshCw,
  ArrowLeft
} from "lucide-react"
import { cn } from "@/lib/utils"
import { SchemaNavigation } from "@/components/explorer/SchemaNavigation"
import { TableView } from "@/components/explorer/TableView"
import { PropertiesPanel } from "@/components/explorer/PropertiesPanel"
import { apiClient } from "@/lib/api"

interface Dictionary {
  project_id: string
  version: number
  name: string
  description: string | null
  schemas: Schema[]
  relationships: Relationship[]
  erd: any
}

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
  columns: Column[]
}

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

export default function SchemaExplorerPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params?.id as string

  // State management
  const [dictionary, setDictionary] = useState<Dictionary | null>(null)
  const [projectName, setProjectName] = useState<string>("")
  const [selectedSchema, setSelectedSchema] = useState<string>("public")
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null)
  const [openTabs, setOpenTabs] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showProperties, setShowProperties] = useState(true)
  const [searchExpanded, setSearchExpanded] = useState(false)

  // Check authentication and load dictionary on mount
  useEffect(() => {
    const checkAuthAndLoad = async () => {
      try {
        const isAuthenticated = await apiClient.get('/api/v1/auth/me').then(() => true).catch(() => false);
        if (!isAuthenticated) {
          router.push('/login');
          return;
        }
        await loadProjectDetails();
        await loadDictionary();
      } catch (error) {
        console.error('Error checking authentication:', error);
        router.push('/login');
      }
    };

    checkAuthAndLoad();
  }, [projectId])

  const loadProjectDetails = async () => {
    try {
      const response = await apiClient.get<{ project: { id: string; name: string; description?: string } }>(`/api/v1/projects/${projectId}`)
      if (response.project?.name) {
        setProjectName(response.project.name)
      }
    } catch (error) {
      console.error("Error loading project details:", error)
    }
  }

  const loadDictionary = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get<{ data: { dictionary: Dictionary; version: any } }>(`/api/v1/projects/${projectId}/versions/latest`)
      if (response.data?.dictionary) {
        setDictionary(response.data.dictionary)
        // Set first schema as selected by default
        if (response.data.dictionary.schemas?.length > 0) {
          setSelectedSchema(response.data.dictionary.schemas[0].name)
        }
      } else {
        // No dictionary exists, create initial version
        await createInitialVersion()
      }
    } catch (error: any) {
      console.error("Error loading dictionary:", error)
      // If 404, try to create initial version
      if (error.status === 404) {
        await createInitialVersion()
      }
    } finally {
      setLoading(false)
    }
  }

  const createInitialVersion = async () => {
    try {
      const response = await apiClient.post<{ data: { dictionary: Dictionary } }>(`/api/v1/projects/${projectId}/versions`, {
        name: "Initial Version",
        description: "Initial dictionary version"
      })
      
      if (response.data?.dictionary) {
        setDictionary(response.data.dictionary)
        // Set first schema as selected by default
        if (response.data.dictionary.schemas?.length > 0) {
          setSelectedSchema(response.data.dictionary.schemas[0].name)
        }
      }
    } catch (error) {
      console.error("Error creating initial version:", error)
    }
  }

  const handleTableSelect = (tableName: string) => {
    setSelectedTable(tableName)
    // Add to open tabs if not already there
    if (!openTabs.includes(tableName)) {
      setOpenTabs([...openTabs, tableName])
    }
    setActiveTab(tableName)
  }

  const handleCloseTab = (tableName: string) => {
    const newTabs = openTabs.filter(t => t !== tableName)
    setOpenTabs(newTabs)
    
    // Switch to another tab if closing active tab
    if (activeTab === tableName) {
      setActiveTab(newTabs[newTabs.length - 1] || "")
      setSelectedTable(newTabs[newTabs.length - 1] || null)
    }
  }

  const handleSaveChanges = async () => {
    try {
      setSaving(true)
      
      // If no dictionary exists, create initial version first
      if (!dictionary || !dictionary.version) {
        await createInitialVersion()
        console.log("Initial version created")
        return
      }
      
      // Save current dictionary state using PATCH
      await apiClient.put(`/api/v1/projects/${projectId}/versions/${dictionary.version}`, {
        schemas: dictionary.schemas,
        relationships: dictionary.relationships
      })
      // Show success message
      console.log("Changes saved successfully")
    } catch (error) {
      console.error("Error saving changes:", error)
    } finally {
      setSaving(false)
    }
  }

  const handleCreateSchema = async () => {
    try {
      // If no dictionary exists, create initial version first
      if (!dictionary) {
        await createInitialVersion()
      }
      
      // Generate a unique schema name
      const existingSchemaNames = dictionary?.schemas.map(s => s.name) || []
      let schemaName = "new_schema"
      let counter = 1
      while (existingSchemaNames.includes(schemaName)) {
        schemaName = `new_schema_${counter}`
        counter++
      }
      
      // Add a new schema to the dictionary
      const newSchema: Schema = {
        name: schemaName,
        description: "New schema",
        tables: [],
        is_collapsed: false
      }
      
      const updatedSchemas = [...(dictionary?.schemas || []), newSchema]
      
      // Update local state
      setDictionary(prev => prev ? { ...prev, schemas: updatedSchemas } : null)
      setSelectedSchema(newSchema.name)
      
      // Save to backend
      if (dictionary && dictionary.version) {
        await apiClient.put(`/api/v1/projects/${projectId}/versions/${dictionary.version}`, {
          schemas: updatedSchemas,
          relationships: dictionary.relationships
        })
        console.log("Schema created successfully")
      }
    } catch (error) {
      console.error("Error creating schema:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" role="status" aria-label="Loading schema explorer">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Loading schema explorer...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Schema Navigation */}
        <aside className="w-64 border-r bg-muted/10 flex flex-col" role="complementary" aria-label="Schema navigation">
          {/* Left Panel Header */}
          <div className="border-b px-2 py-2 flex flex-col space-y-2">
            <Button
              variant="ghost"
              size="lg"
              className="rounded-lg justify-start w-auto px-2"
              onClick={() => router.push(`/projects`)}
              aria-label="Back to projects"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <div className="px-2 flex items-center justify-between">
              <h1 className="text-base font-semibold">{projectName || "Loading..."}</h1>
              <Badge variant="secondary" className="text-xs" aria-label={`Version ${dictionary?.version || 1}`}>V{dictionary?.version || 1}</Badge>
            </div>
          </div>

          {/* Search Section */}
          <div className="p-2">
            {!searchExpanded ? (
              <Button
                variant="ghost"
                size="lg"
                className="rounded-lg justify-start w-auto px-2"
                onClick={() => setSearchExpanded(true)}
                aria-label="Open search"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  placeholder="Search tables..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={() => {
                    if (!searchQuery) {
                      setSearchExpanded(false)
                    }
                  }}
                  className="pl-8 h-10"
                  aria-label="Search tables"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    className="absolute right-2 top-1/2 transform -translate-y-1/2"
                    onClick={() => {
                      setSearchQuery("")
                      setSearchExpanded(false)
                    }}
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4 text-muted-foreground hover:text-foreground" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
          
          <ScrollArea className="flex-1">
            <SchemaNavigation
              schemas={dictionary?.schemas || []}
              selectedSchema={selectedSchema}
              selectedTable={selectedTable}
              searchQuery={searchQuery}
              onSchemaSelect={setSelectedSchema}
              onTableSelect={handleTableSelect}
              onSchemaUpdate={(schemas) => setDictionary(prev => prev ? {...prev, schemas} : null)}
              onCreateSchema={handleCreateSchema}
            />
          </ScrollArea>
        </aside>

        {/* Center - Table Tabs and Content */}
        <main className="flex-1 flex flex-col" role="main">
          {/* Main Header with Actions */}
          <header className="border-b px-4 py-2 flex items-center justify-end" role="banner">
            <div className="flex items-center space-x-2">
              <Button
                size="lg"
                variant="outline"
                className="rounded-lg"
                onClick={loadDictionary}
                disabled={loading}
                aria-label="Refresh schema data"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh
              </Button>
              <Button
                size="lg"
                className="rounded-lg"
                onClick={handleSaveChanges}
                disabled={saving}
                loading={saving}
                loadingText="Saving..."
                aria-label="Save schema changes"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Changes
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="rounded-lg"
                onClick={() => setShowProperties(!showProperties)}
                aria-label={showProperties ? 'Hide properties panel' : 'Show properties panel'}
              >
                <PanelRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </header>

          {openTabs.length > 0 ? (
            <>
              {/* Tab Bar */}
              <div className="border-b bg-background">
                <div className="flex items-center px-2 py-1 space-x-1 overflow-x-auto">
                  {openTabs.map(tableName => (
                    <div
                      key={tableName}
                      className={cn(
                        "group flex items-center px-3 py-1.5 rounded-t-md cursor-pointer",
                        "border border-b-0",
                        activeTab === tableName
                          ? "bg-background border-border"
                          : "bg-muted/30 border-transparent hover:bg-muted/50"
                      )}
                      onClick={() => {
                        setActiveTab(tableName)
                        setSelectedTable(tableName)
                      }}
                    >
                      <Table className="h-3 w-3 mr-1.5" />
                      <span className="text-sm">{tableName}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCloseTab(tableName)
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Table Content */}
              <div className="flex-1 overflow-hidden">
                {dictionary && activeTab && (
                  <TableView
                    table={
                      dictionary.schemas
                        .flatMap(s => s.tables)
                        .find(t => t.name === activeTab)!
                    }
                    relationships={dictionary.relationships.filter(
                      r => r.source_table === activeTab || r.target_table === activeTab
                    )}
                    onTableUpdate={(updatedTable) => {
                      // Update table in dictionary
                      setDictionary(prev => {
                        if (!prev) return null
                        const newSchemas = prev.schemas.map(schema => ({
                          ...schema,
                          tables: schema.tables.map(t =>
                            t.name === updatedTable.name ? updatedTable : t
                          )
                        }))
                        return { ...prev, schemas: newSchemas }
                      })
                    }}
                    onColumnSelect={setSelectedColumn}
                    selectedColumn={selectedColumn}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" aria-hidden="true" />
                <p>Select a table from the explorer to begin</p>
              </div>
            </div>
          )}
        </main>

        {/* Right Sidebar - Properties Panel */}
        {showProperties && (
          <aside className="w-80 border-l bg-muted/10" role="complementary" aria-label="Properties panel">
            <PropertiesPanel
              selectedTable={
                dictionary?.schemas
                  .flatMap(s => s.tables)
                  .find(t => t.name === selectedTable) || null
              }
              selectedColumn={
                selectedTable && selectedColumn
                  ? dictionary?.schemas
                      .flatMap(s => s.tables)
                      .find(t => t.name === selectedTable)
                      ?.columns.find(c => c.name === selectedColumn) || null
                  : null
              }
              onPropertyUpdate={(updates) => {
                // Handle property updates
                console.log("Property updates:", updates)
              }}
            />
          </aside>
        )}
      </div>
    </div>
  )
}