
import { createFileRoute , Link} from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/privacy')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
      <h1 className="text-4xl font-bold">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated: November 28, 2026
      </p>

      <p className="mt-8 leading-7 text-muted-foreground">
        At Tasky, we respect your privacy. This policy explains how we
        collect, use, and protect your information when you use our
        team collaboration and task management platform.
      </p>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold">1. Information We Collect</h2>
        <p className="leading-7 text-muted-foreground">
          We collect information you provide when creating an account,
          including your name, email address, and authentication
          information. We also store the tasks, projects, teams, and
          collaboration data you create or interact with.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">2. How We Use Your Information</h2>
        <p className="leading-7 text-muted-foreground">
          Your information is used exclusively to provide and improve
          Tasky's features, including account management, task
          organization, project collaboration, team management, and
          notifications.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">3. Data Security</h2>
        <p className="leading-7 text-muted-foreground">
          We implement security measures to protect your information.
          These include authentication mechanisms, JWT-based
          authentication, and access controls designed to prevent
          unauthorized access.
        </p>
          <p className="leading-7 text-muted-foreground">
          However, no online service can guarantee absolute security.
          Users should keep their account credentials confidential.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">4. Data Sharing and Selling</h2>
        <p className="leading-7 text-muted-foreground">
          We do not sell, rent, or trade your personal information
          to third parties. Your data is used to operate Tasky and
          provide its services. We do not share personal information
          for advertising purposes.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">5. Data Storage and Retention</h2>
        <p className="leading-7 text-muted-foreground">
          Your information is stored using the infrastructure and
          services required to operate the application. Data may be
          retained while your account is active or as needed to
          operate the service.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">6. Your Rights</h2>
        <p className="leading-7 text-muted-foreground">
          You may request access to, correction of, or deletion of
          your personal information by contacting us.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">7. Changes to This Policy</h2>
        <p className="leading-7 text-muted-foreground">
          We may update this Privacy Policy as Tasky evolves.
          Any changes will be reflected on this page.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">8. Contact</h2>
        <p className="leading-7 text-muted-foreground">
          If you have questions about this Privacy Policy, please
          contact the Tasky team.
        </p>
      </section>
    </main>
  )
}
