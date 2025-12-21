import type { Metadata } from "next"
import {
  LandingNavbar,
  HeroSection,
  FeaturesSection,
  CTASection,
  Footer,
} from "@/components/landing"

export const metadata: Metadata = {
  title: "FuckDB - Visual Database Schema Designer & Collaboration Tool",
  description:
    "Design, visualize, and version-control your database schemas with ease. The best ER diagram tool for modern development teams. Create beautiful entity-relationship diagrams, manage schema versions, and export to any database.",
  keywords: [
    "database design",
    "schema visualization",
    "erd tool",
    "entity relationship diagram",
    "sql designer",
    "database schema",
    "visual database design",
    "schema version control",
    "postgresql designer",
    "mysql designer",
  ],
  openGraph: {
    title: "FuckDB - Visual Database Schema Designer",
    description:
      "Design, visualize, and version-control your database schemas with ease. The modern way for development teams.",
    type: "website",
    siteName: "FuckDB",
  },
  twitter: {
    card: "summary_large_image",
    title: "FuckDB - Visual Database Schema Designer",
    description:
      "Design, visualize, and version-control your database schemas with ease.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
}

export default function LandingPage() {
  return (
    <>
      <LandingNavbar />
      <main id="main-content">
        <HeroSection />
        <FeaturesSection />
        <CTASection />
      </main>
      <Footer />
    </>
  )
}
