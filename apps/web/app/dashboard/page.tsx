'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { LogOut, User, Settings, BarChart3, Home, FolderOpen } from 'lucide-react'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, LoadingSpinner, SkipNavigation } from '@fuckdb/ui'
import api, { getFirstName } from '@/lib/api'

interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
  role?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
    [key: string]: any;
  };
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [projectCount, setProjectCount] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileResponse, projectsResponse] = await Promise.all([
          api.user.getProfile(),
          api.projects.getProjects()
        ])
        
        if (profileResponse.status === 'success' && profileResponse.profile) {
          const userProfile: User = {
            id: profileResponse.profile.id,
            email: profileResponse.profile.email,
            full_name: profileResponse.profile.full_name,
            avatar_url: profileResponse.profile.avatar_url,
            created_at: profileResponse.profile.created_at,
            updated_at: profileResponse.profile.updated_at,
            role: profileResponse.profile.role,
            user_metadata: {
              full_name: profileResponse.profile.full_name,
              avatar_url: profileResponse.profile.avatar_url,
            }
          }
          setUser(userProfile)
        } else {
          router.push('/login')
        }

        if (projectsResponse.status === 'success' && projectsResponse.projects) {
          setProjectCount(projectsResponse.projects.length)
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-muted flex items-center justify-center" role="status" aria-label="Loading dashboard">
        <LoadingSpinner size="lg" label="Loading dashboard..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-muted">
      <SkipNavigation />
      
      <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-50" role="banner">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center" aria-hidden="true">
                <Home className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm truncate max-w-[150px]" title={user?.user_metadata?.full_name || user?.email || 'User'}>
                  {user?.user_metadata?.full_name || user?.email || 'User'}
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

      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <section className="text-center py-12" aria-labelledby="welcome-heading">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <h2 id="welcome-heading" className="mb-4">
                Welcome back, {getFirstName(user?.full_name)}!
              </h2>
              <p className="text-lead max-w-2xl mx-auto">
                You have successfully signed in to your account. This is your dashboard where you can manage your data and settings.
              </p>
            </motion.div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Dashboard statistics">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Card 
                className="cursor-pointer transition-shadow hover:shadow-xl group" 
                onClick={() => router.push('/projects')}
                role="link"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); router.push('/projects') }}}
                aria-label={`View ${projectCount} ${projectCount === 1 ? 'project' : 'projects'}`}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Projects</CardTitle>
                  <FolderOpen className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold group-hover:text-primary transition-colors">{projectCount}</div>
                  <p className="text-xs text-muted-foreground">
                    {projectCount === 1 ? 'Active project' : 'Active projects'}
                  </p>
                  <div className="mt-4">
                    <Button variant="outline" size="sm" className="w-full group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                      View Projects
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
            >
              <Card className="transition-shadow hover:shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Account Info</CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">Profile</div>
                  <p className="text-xs text-muted-foreground">
                    Manage your account settings
                  </p>
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Email:</span> {user?.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Name:</span> {user?.full_name || 'Not set'}
                    </p>
                    {user?.created_at && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Joined:</span> {new Date(user.created_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <Card className="transition-shadow hover:shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Analytics</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    Total activities this month
                  </p>
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">
                      Your activity data will appear here once you start using the platform.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Card className="transition-shadow hover:shadow-xl">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Settings</CardTitle>
                  <Settings className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">Configure</div>
                  <p className="text-xs text-muted-foreground">
                    Customize your experience
                  </p>
                  <div className="mt-4">
                    <Button variant="outline" size="sm" className="w-full">
                      Manage Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </section>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Getting Started</CardTitle>
                <CardDescription>
                  Here are some things you can do to get the most out of your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50 border">
                    <h4 className="font-medium mb-2">Complete your profile</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Add more information to your profile to personalize your experience.
                    </p>
                    <Button variant="outline" size="sm">
                      Update Profile
                    </Button>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 border">
                    <h4 className="font-medium mb-2">Explore features</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Discover all the tools and features available in your dashboard.
                    </p>
                    <Button variant="outline" size="sm">
                      Take Tour
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}
