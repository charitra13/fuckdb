'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Search, Plus, User, LogOut, FolderOpen, Calendar } from 'lucide-react'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Label, Textarea, LoadingSpinner, SkipNavigation, Alert, AlertDescription } from '@fuckdb/ui'
import api, { getFirstName } from '@/lib/api'

interface Project {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  full_name?: string;
  created_at?: string;
  role?: string;
}

export default function ProjectsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '' })
  const [formError, setFormError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileResponse, projectsResponse] = await Promise.all([
          api.user.getProfile(),
          api.projects.getProjects()
        ])
        
        if (profileResponse.status === 'success' && profileResponse.profile) {
          setUser(profileResponse.profile)
        } else {
          router.push('/login')
          return
        }

        if (projectsResponse.status === 'success' && projectsResponse.projects) {
          setProjects(projectsResponse.projects)
          setFilteredProjects(projectsResponse.projects)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        router.push('/login')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [router])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProjects(projects)
    } else {
      const filtered = projects.filter(project =>
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      setFilteredProjects(filtered)
    }
  }, [searchQuery, projects])

  const handleSignOut = async () => {
    try {
      await api.auth.signout()
      setUser(null)
      router.push('/login')
    } catch (error) {
      console.error('Error signing out:', error)
      setUser(null)
      router.push('/login')
    }
  }

  const handleNewProject = () => {
    setFormData({ name: '', description: '' })
    setFormError('')
    setIsDialogOpen(true)
  }

  const handleCreateProject = async () => {
    if (!formData.name.trim()) {
      setFormError('Project name is required')
      return
    }

    if (formData.name.length > 100) {
      setFormError('Project name must not exceed 100 characters')
      return
    }

    if (formData.description && formData.description.length > 500) {
      setFormError('Project description must not exceed 500 characters')
      return
    }

    setFormError('')
    setIsCreating(true)

    try {
      const response = await api.projects.createProject(
        formData.name.trim(),
        formData.description.trim() || undefined
      )

      if (response.status === 'success' && response.project) {
        const newProject = response.project
        setProjects([newProject, ...projects])
        setFilteredProjects([newProject, ...filteredProjects])
        
        setIsDialogOpen(false)
        setFormData({ name: '', description: '' })
      }
    } catch (error: any) {
      console.error('Error creating project:', error)
      setFormError(error.message || 'Failed to create project. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-muted flex items-center justify-center" role="status" aria-label="Loading projects">
        <LoadingSpinner size="lg" label="Loading projects..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-muted">
      <SkipNavigation />
      
      <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-50" role="banner">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center" aria-hidden="true">
                <span className="text-primary-foreground font-bold text-lg">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <h1 className="text-2xl font-bold">
                {getFirstName(user?.full_name)}'s Projects
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm truncate max-w-[150px]" title={user?.full_name || user?.email || 'User'}>
                  {user?.full_name || user?.email || 'User'}
                </span>
              </div>
              <Button
                onClick={handleSignOut}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
                aria-label="Sign out of your account"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" aria-hidden="true" />
            <Input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              aria-label="Search projects"
            />
          </div>
          <Button 
            onClick={handleNewProject}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New project</span>
          </Button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12" id="main-content" role="main">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {filteredProjects.length === 0 ? (
            <div className="text-center py-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
              >
                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" aria-hidden="true" />
                <h3 className="text-lg font-medium mb-2">
                  {searchQuery ? 'No projects found' : 'No projects yet'}
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {searchQuery 
                    ? `No projects match "${searchQuery}". Try searching for something else.`
                    : 'Get started by creating your first project. Click the "New project" button above.'
                  }
                </p>
                {!searchQuery && (
                  <Button 
                    onClick={handleNewProject}
                    className="mt-4"
                  >
                    <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                    Create your first project
                  </Button>
                )}
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <Card 
                    className="transition-shadow hover:shadow-xl cursor-pointer group"
                    onClick={() => router.push(`/projects/${project.id}/explorer`)}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); router.push(`/projects/${project.id}/explorer`) }}}
                    aria-label={`Open project ${project.name}`}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="group-hover:text-primary transition-colors truncate">
                          {project.name}
                        </CardTitle>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3 mr-1" aria-hidden="true" />
                          <time dateTime={project.created_at}>{formatDate(project.created_at)}</time>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="line-clamp-3 min-h-[4.5rem]">
                        {project.description || 'No description provided.'}
                      </CardDescription>
                      <div className="mt-4 pt-4 border-t">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full group-hover:bg-accent group-hover:text-accent-foreground transition-colors"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/projects/${project.id}/explorer`)
                          }}
                        >
                          View Project
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Enter the details for your new project. You can always edit these later.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="project-name">
                Project Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="project-name"
                placeholder="Enter project name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isCreating}
                maxLength={100}
                className="w-full"
                aria-required="true"
              />
              <span className="text-xs text-muted-foreground">
                {formData.name.length}/100 characters
              </span>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-description">Description (Optional)</Label>
              <Textarea
                id="project-description"
                placeholder="Enter project description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={isCreating}
                maxLength={500}
                rows={4}
                className="w-full resize-none"
              />
              <span className="text-xs text-muted-foreground">
                {formData.description.length}/500 characters
              </span>
            </div>
            {formError && (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCreateProject}
              disabled={isCreating || !formData.name.trim()}
              loading={isCreating}
              loadingText="Creating..."
            >
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
