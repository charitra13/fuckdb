"use client"

import { useEffect, useState, use } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { ExplorerSidebar } from "@/components/explorer-sidebar"
import { SchemaTable } from "@/components/schema-table"
import { ColumnProperties } from "@/components/column-properties"
import { projectsApi, versionsApi, mapDictionaryToSchemasUI, type Column, type Table, type Project, type Schema } from "@/lib/api"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { notFound } from "next/navigation"
import { CreateTableDialog } from "@/components/create-table-dialog"
import { EditTableDialog } from "@/components/edit-table-dialog"
import { DeleteTableDialog } from "@/components/delete-table-dialog"

interface OpenTab {
  id: string
  schemaName: string
  tableName: string
  table: Table
}

export default function ExplorerPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [schemas, setSchemas] = useState<Record<string, Schema>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [versionRow, setVersionRow] = useState<{ version: number; name?: string; description?: string } | null>(null)

  const refreshLatest = async () => {
    const latest = await versionsApi.latest(projectId)
    // Store the full version object, not just the number
    setVersionRow(latest.version ? {
      version: latest.version.version || latest.version,
      name: latest.version.name,
      description: latest.version.description
    } : null)
    
    if (latest.dictionary) {
      setSchemas(mapDictionaryToSchemasUI(latest.dictionary))
    } else {
      setSchemas({})
    }
  }

  async function createNewVersion() {
    try {
      setLoading(true)
      const name = `Version ${new Date().toISOString()}`
      const description = "Created from UI"
      await versionsApi.create(projectId, { name, description })
      await refreshLatest()
    } catch (e) {
      const msg = typeof e === 'object' && e && 'message' in e ? String((e as { message?: unknown }).message) : 'Failed to create version'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const p = await projectsApi.get(projectId)
        if (!mounted) return
        setProject(p)
        await refreshLatest()
      } catch (e: unknown) {
        if (!mounted) return
        const msg = typeof e === 'object' && e && 'message' in e ? String((e as { message?: unknown }).message) : 'Failed to load project'
        setError(msg)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [projectId])

  const noVersion = !loading && (!!project && Object.keys(schemas).length === 0)

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)
  const [openTabs, setOpenTabs] = useState<OpenTab[]>([])
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [selectedColumn, setSelectedColumn] = useState<{ column: Column; tableName: string } | null>(null)
  const [creatingTable, setCreatingTable] = useState(false)
  const [editingTable, setEditingTable] = useState<Table | null>(null)
  const [deletingTable, setDeletingTable] = useState<string | null>(null)
  const [activeSchemaName, setActiveSchemaName] = useState<string | null>(null)

  const handleTableClick = (schemaName: string, tableName: string, table: Table) => {
    const tabId = `${schemaName}.${tableName}`
    const existingTab = openTabs.find((tab) => tab.id === tabId)

    if (existingTab) {
      setActiveTab(tabId)
    } else {
      const newTab: OpenTab = { id: tabId, schemaName, tableName, table }
      setOpenTabs([...openTabs, newTab])
      setActiveSchemaName(schemaName)
      setActiveTab(tabId)
    }
  }

  const handleCloseTab = (tabId: string) => {
    const newTabs = openTabs.filter((tab) => tab.id !== tabId)
    setOpenTabs(newTabs)

    if (activeTab === tabId) {
      setActiveTab(newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null)
    }
  }

  const handleColumnClick = (column: Column, tableName: string) => {
    setSelectedColumn({ column, tableName })
    setRightPanelCollapsed(false)
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <Navbar userName={project?.name || "User"} />

      <div className="flex flex-1 overflow-hidden">
        {/* Show loading/error/noVersion states as full-screen overlays */}
        {(loading || error || noVersion) ? (
          <>
            {loading && (
              <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">Loading...</div>
            )}
            {error && !loading && (
              <div className="flex flex-1 items-center justify-center text-sm text-destructive-foreground">{error}</div>
            )}
            {noVersion && (
              <div className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground">
                <div>
                  <p>No dictionary versions found for this project yet.</p>
                  <p className="mt-1">Create your first version to start exploring tables.</p>
                  <div className="mt-3 flex justify-center">
                    <Button size="sm" onClick={createNewVersion}>Create Version</Button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Left Sidebar */}
            <motion.div
              initial={false}
              animate={{ width: sidebarCollapsed ? 0 : 280 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="border-r border-border"
            >
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="h-full w-[280px]"
                  >
                    {project ? (
                      <ExplorerSidebar
                        project={project}
                        schemas={schemas}
                        onTableClick={handleTableClick}
                        activeTableId={activeTab}
                        version={versionRow?.version ?? null}
                        versionRow={versionRow}
                        onCreateVersion={createNewVersion}
                        isRefreshing={loading}
                      />
                    ) : (
                      <div className="p-4 text-sm text-muted-foreground">Loading schema...</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Sidebar Toggle Button */}
            <div className="flex items-start border-r border-border">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="h-8 w-8 rounded-none border-b border-border"
              >
                {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </Button>
            </div>

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-hidden">
              {openTabs.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                  <div className="text-center">
                    <p className="text-lg font-medium text-muted-foreground">No tables open</p>
                    <p className="text-sm text-muted-foreground">Select a table from the sidebar to get started</p>
                  </div>
                </div>
              ) : (
                <Tabs value={activeTab || undefined} onValueChange={setActiveTab} className="flex flex-1 flex-col">
                  <div className="border-b border-border">
                    <div className="flex items-center justify-between">
                      <TabsList className="h-auto w-full justify-start rounded-none border-0 bg-transparent p-0">
                        <ScrollArea className="w-full">
                          <div className="flex">
                            {openTabs.map((tab) => (
                              <TabsTrigger
                                key={tab.id}
                                value={tab.id}
                                className="group relative rounded-none border-r border-border data-[state=active]:bg-muted"
                              >
                                <span className="font-mono text-xs">{tab.id}</span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleCloseTab(tab.id)
                                  }}
                                  className="ml-2 h-4 w-4 p-0 opacity-0 transition-opacity group-hover:opacity-100"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </TabsTrigger>
                            ))}
                          </div>
                        </ScrollArea>
                      </TabsList>
                      <div className="pr-2">
                        <Button size="sm" variant="outline" disabled={!versionRow} onClick={() => setCreatingTable(true)}>
                          New Table
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    {openTabs.map((tab) => (
                      <TabsContent key={tab.id} value={tab.id} className="h-full m-0 p-0">
                        <div className="relative">
                          <div className="absolute right-3 top-3 z-10 flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setEditingTable(tab.table)}>
                              Edit Table
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setDeletingTable(tab.table.name)}>
                              Delete Table
                            </Button>
                          </div>
                          <SchemaTable table={tab.table} onColumnClick={handleColumnClick} />
                        </div>
                      </TabsContent>
                    ))}
                  </div>
                </Tabs>
              )}
            </div>

            {/* Right Panel Toggle Button */}
            <div className="flex items-start border-l border-border">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
                className="h-8 w-8 rounded-none border-b border-border"
              >
                {rightPanelCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>

            {/* Right Sidebar - Properties Panel */}
            <motion.div
              initial={false}
              animate={{ width: rightPanelCollapsed ? 0 : 320 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="border-l border-border"
            >
              <AnimatePresence>
                {!rightPanelCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="h-full w-[320px]"
                  >
                    <ColumnProperties selectedColumn={selectedColumn} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      {/* Table dialogs */}
      <CreateTableDialog
        open={creatingTable}
        onOpenChange={(o) => setCreatingTable(o)}
        projectId={projectId}
        version={versionRow?.version ?? 0}
        schemas={schemas}
        onCreated={refreshLatest}
      />
      <EditTableDialog
        open={!!editingTable}
        onOpenChange={(o) => !o && setEditingTable(null)}
        projectId={projectId}
        version={versionRow?.version ?? 0}
        schemaName={activeSchemaName || "public"}
        table={editingTable}
        onUpdated={refreshLatest}
      />
      <DeleteTableDialog
        open={!!deletingTable}
        onOpenChange={(o) => !o && setDeletingTable(null)}
        projectId={projectId}
        version={versionRow?.version ?? 0}
        schemaName={activeSchemaName || "public"}
        tableName={deletingTable}
        onDeleted={refreshLatest}
      />
    </div>
  )
}
