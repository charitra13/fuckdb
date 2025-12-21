"use client"

import { motion } from "framer-motion"
import {
  TableProperties,
  GitBranch,
  Eye,
  Zap,
  Shield,
  Workflow,
} from "lucide-react"

const features = [
  {
    icon: TableProperties,
    title: "Visual Schema Design",
    description:
      "Drag-and-drop interface to design your database tables and relationships. No SQL knowledge required to get started.",
  },
  {
    icon: GitBranch,
    title: "Version Control",
    description:
      "Track every change to your schema with built-in versioning. Roll back anytime, compare versions, and never lose work.",
  },
  {
    icon: Eye,
    title: "ER Diagram Visualization",
    description:
      "Automatically generate beautiful entity-relationship diagrams from your schema. See the big picture instantly.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "Built with modern technology for instant feedback. Changes reflect immediately without page reloads.",
  },
  {
    icon: Shield,
    title: "Secure by Default",
    description:
      "Your schemas are encrypted and protected. Role-based access control ensures the right people see the right data.",
  },
  {
    icon: Workflow,
    title: "Export Anywhere",
    description:
      "Generate SQL migrations for PostgreSQL, MySQL, SQLite, and more. Export to JSON, YAML, or custom formats.",
  },
]

const containerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center mb-16"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">
            Features
          </h2>
          <p className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to design databases
          </p>
          <p className="mt-4 text-lg text-muted-foreground">
            From solo projects to team collaboration, FuckDB has the tools to streamline your database design workflow.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-50px" }}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative rounded-2xl border border-border bg-card p-8 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

