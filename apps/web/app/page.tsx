'use client'

import Link from "next/link";
import { motion } from "framer-motion";
import { Database, ArrowRight, Shield, Zap, Cloud, Users, BarChart3 } from "lucide-react";
import { Button } from "@fuckdb/ui";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/50 to-muted">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto" role="navigation">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Database className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">FuckDB</span>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6" role="main">
        <section className="py-20 text-center" aria-labelledby="hero-heading">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 id="hero-heading" className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
              Full-Stack Database
              <span className="block text-primary mt-2">Schema Visualizer</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Design, visualize, and manage your database schemas with ease. 
              Generate ERD diagrams, export SQL scripts, and collaborate with your team in real-time.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Start Building <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">View Demo</Link>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-20" aria-labelledby="features-heading">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <h2 id="features-heading" className="text-3xl font-bold text-center mb-12">
              Everything you need to manage your database
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Database className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Data Dictionary Management</h3>
                <p className="text-muted-foreground">
                  Import CSV/Excel files, create and edit schemas through an intuitive UI with version control.
                </p>
              </motion.div>

              {/* Feature 2 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">ERD Generation</h3>
                <p className="text-muted-foreground">
                  Auto-generate ERD diagrams from your data dictionaries with drag-and-drop editing.
                </p>
              </motion.div>

              {/* Feature 3 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">SQL Export</h3>
                <p className="text-muted-foreground">
                  Export schema scripts for multiple SQL dialects including MySQL, PostgreSQL, and Oracle.
                </p>
              </motion.div>

              {/* Feature 4 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Secure & Reliable</h3>
                <p className="text-muted-foreground">
                  Enterprise-grade security with row-level security and OAuth authentication.
                </p>
              </motion.div>

              {/* Feature 5 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Team Collaboration</h3>
                <p className="text-muted-foreground">
                  Real-time collaboration with your team, Google Docs style editing experience.
                </p>
              </motion.div>

              {/* Feature 6 */}
              <motion.div 
                className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
                whileHover={{ y: -5 }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Cloud className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI-Powered</h3>
                <p className="text-muted-foreground">
                  LLM assistance for SQL generation, ERD building, and schema optimization.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="py-20 text-center" aria-labelledby="cta-heading">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="bg-card rounded-2xl p-12 border shadow-lg"
          >
            <h2 id="cta-heading" className="text-3xl font-bold mb-4">
              Ready to streamline your database workflow?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join developers and teams who are building better database schemas with FuckDB.
            </p>
            <Button size="lg" asChild>
              <Link href="/signup">
                Get Started for Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t py-8" role="contentinfo">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 FuckDB. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
