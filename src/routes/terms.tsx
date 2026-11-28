
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/terms')({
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
      <h1 className="text-4xl font-bold">Terms of Service</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated: November 28, 2026
      </p>

      <p className="mt-8 leading-7 text-muted-foreground">
        Welcome to Tasky. By accessing or using our platform,
        you agree to these Terms of Service. Please read them
        carefully before using the application.
      </p>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold">1. About Tasky</h2>
        <p className="leading-7 text-muted-foreground">
          Tasky is an MVP team collaboration and task management
          platform designed to help users organize projects,
          manage tasks, create teams, and collaborate with others.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">2. Account Responsibilities</h2>
        <p className="leading-7 text-muted-foreground">
          You are responsible for maintaining the confidentiality
          of your account credentials and for activities performed
          through your account. You must provide accurate
          information when registering.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">3. Acceptable Use</h2>
        <p className="leading-7 text-muted-foreground">
          You agree not to misuse the platform, attempt unauthorized
          access, interfere with its operation, distribute malicious
          content, or use Tasky for unlawful activities.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">4. User Content</h2>
        <p className="leading-7 text-muted-foreground">
          You retain responsibility for the content you create,
          upload, or share through Tasky, including tasks, project
          information, and team communications. You must have the
          necessary rights to share that content.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">5. Security</h2>
        <p className="leading-7 text-muted-foreground">
          Tasky uses authentication and authorization mechanisms,
          including JWT-based authentication, to help protect
          accounts and restrict access to resources.
        </p>
        <p className="leading-7 text-muted-foreground">
          While we take reasonable steps to protect the platform,
          we cannot guarantee uninterrupted or completely
          risk-free operation.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">6. Service Availability</h2>
        <p className="leading-7 text-muted-foreground">
          Tasky is currently an MVP and is provided for testing
          and development purposes. Features may change, become
          temporarily unavailable, or be discontinued without
          prior notice.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">7. Account Suspension</h2>
        <p className="leading-7 text-muted-foreground">
          We reserve the right to suspend or restrict access to
          accounts that violate these terms or threaten the
          security and stability of the platform.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">8. Limitation of Liability</h2>
        <p className="leading-7 text-muted-foreground">
          To the extent permitted by applicable law, Tasky is
          provided on an "as is" and "as available" basis.
          We are not responsible for data loss, service
          interruptions, or damages resulting from the use
          of the platform.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">9. Changes to These Terms</h2>
        <p className="leading-7 text-muted-foreground">
          We may update these Terms as the platform evolves.
          Continued use of Tasky after changes take effect
          constitutes acceptance of the updated terms, where
          permitted by applicable law.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">10. Contact</h2>
        <p className="leading-7 text-muted-foreground">
          For questions regarding these Terms, please contact
          the Tasky team.
        </p>
      </section>
    </main>
  )
}
