"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, Table2, GitBranch, Columns3 } from "lucide-react"
import { motion } from "framer-motion"

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.15,
    },
  },
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen pt-32 pb-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[400px] w-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mx-auto max-w-3xl text-center"
        >
          {/* Badge */}
          <motion.div variants={fadeInUp} className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 text-sm font-medium text-muted-foreground backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              Visual Database Design Made Simple
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeInUp}
            className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Design Your Database
            <span className="block mt-2 bg-gradient-to-r from-foreground via-foreground/80 to-muted-foreground bg-clip-text text-transparent">
              Schema Visually
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={fadeInUp}
            className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl"
          >
            The modern way to design, visualize, and version-control your database schemas. 
            Stop wrestling with SQL migrations. Start building with clarity.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeInUp}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" className="rounded-lg h-12 px-8 text-base" asChild>
              <Link href="/signup" className="inline-flex items-center gap-2">
                Start Building Free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="rounded-lg h-12 px-8 text-base" asChild>
              <Link href="#features">See How It Works</Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* Visual Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-20 mx-auto max-w-5xl"
        >
          <div className="relative rounded-2xl border border-border bg-card shadow-2xl shadow-primary/5 overflow-hidden">
            {/* Window Controls */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-destructive/60" />
                <div className="h-3 w-3 rounded-full bg-warning/60" />
                <div className="h-3 w-3 rounded-full bg-success/60" />
              </div>
              <div className="flex-1 text-center">
                <span className="text-xs text-muted-foreground font-medium">Schema Explorer — FuckDB</span>
              </div>
            </div>

            {/* Mock Content */}
            <div className="grid grid-cols-12 min-h-[400px]">
              {/* Sidebar */}
              <div className="col-span-3 border-r border-border bg-muted/20 p-4">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                    Schemas
                  </div>
                  {["public", "auth", "storage"].map((schema, i) => (
                    <div
                      key={schema}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                        i === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                      }`}
                    >
                      <Columns3 className="h-4 w-4" aria-hidden="true" />
                      {schema}
                    </div>
                  ))}
                </div>
              </div>

              {/* Main Content */}
              <div className="col-span-9 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Table2 className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span className="font-semibold">users</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <GitBranch className="h-4 w-4" aria-hidden="true" />
                    v1.2.0
                  </div>
                </div>

                {/* Mock Table */}
                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="grid grid-cols-4 gap-px bg-border text-xs font-medium">
                    <div className="bg-muted/50 px-4 py-2.5">Column</div>
                    <div className="bg-muted/50 px-4 py-2.5">Type</div>
                    <div className="bg-muted/50 px-4 py-2.5">Nullable</div>
                    <div className="bg-muted/50 px-4 py-2.5">Primary</div>
                  </div>
                  {[
                    { col: "id", type: "uuid", nullable: false, primary: true },
                    { col: "email", type: "varchar(255)", nullable: false, primary: false },
                    { col: "name", type: "text", nullable: true, primary: false },
                    { col: "created_at", type: "timestamp", nullable: false, primary: false },
                  ].map((row, i) => (
                    <div
                      key={row.col}
                      className={`grid grid-cols-4 gap-px bg-border text-sm ${
                        i % 2 === 0 ? "bg-background" : "bg-muted/20"
                      }`}
                    >
                      <div className="bg-inherit px-4 py-2.5 font-mono text-xs">{row.col}</div>
                      <div className="bg-inherit px-4 py-2.5 text-muted-foreground font-mono text-xs">
                        {row.type}
                      </div>
                      <div className="bg-inherit px-4 py-2.5">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-xs ${
                            row.nullable
                              ? "bg-warning/10 text-warning"
                              : "bg-success/10 text-success"
                          }`}
                        >
                          {row.nullable ? "YES" : "NO"}
                        </span>
                      </div>
                      <div className="bg-inherit px-4 py-2.5">
                        {row.primary && (
                          <span className="inline-block rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary font-medium">
                            PK
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

