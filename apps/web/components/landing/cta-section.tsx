"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { motion } from "framer-motion"

export function CTASection() {
  return (
    <section id="how-it-works" className="py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-16 text-center shadow-2xl sm:px-16 lg:py-24"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 -z-10 opacity-20">
            <svg
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="cta-pattern"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                  x="50%"
                  y="-1"
                >
                  <path d="M0 32V.5H32" fill="none" stroke="currentColor" strokeOpacity="0.3" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#cta-pattern)" />
            </svg>
          </div>

          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to simplify your database design?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-foreground/80">
            Join developers who have already made the switch. Start designing your schemas visually and ship faster.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              className="rounded-lg h-12 px-8 text-base bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              asChild
            >
              <Link href="/signup" className="inline-flex items-center gap-2">
                Get Started Free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-lg h-12 px-8 text-base border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              asChild
            >
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

