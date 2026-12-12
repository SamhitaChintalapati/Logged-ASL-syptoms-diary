import { Link } from 'react-router-dom'
import { primaryButton } from '../styles.ts'

function AboutPage() {
  return (
    <main className="min-h-screen bg-white px-4 py-12 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">About Logged</h1>

        <section aria-labelledby="what-heading" className="mt-8">
          <h2 id="what-heading" className="text-2xl font-bold">
            What it is
          </h2>
          <p className="mt-3 leading-relaxed">
            Logged is a simple symptom diary for adults with ALS (amyotrophic
            lateral sclerosis), or the caregivers who log for them. You note
            day-to-day changes in a few taps, then print a clear 90-day summary
            to bring to your next visit.
          </p>
          <p className="mt-3 leading-relaxed">
            It only shows what you logged. It never diagnoses, explains or
            interprets symptoms, and ratings are your own rating, not a clinical
            score.
          </p>
        </section>

        <section aria-labelledby="project-heading" className="mt-8">
          <h2 id="project-heading" className="text-2xl font-bold">
            A learning project
          </h2>
          <p className="mt-3 leading-relaxed">
            Logged was made by a student in the METY Foundation course. It is a
            learning project, not a medical product.
          </p>
        </section>

        <section aria-labelledby="safety-heading" className="mt-8">
          <h2 id="safety-heading" className="text-2xl font-bold">
            Not medical advice
          </h2>
          <p className="mt-3 leading-relaxed">
            For education only. Not medical advice. In an emergency, call your
            local emergency number. If you are worried about a symptom, talk to
            your doctor or care team.
          </p>
        </section>

        <section aria-labelledby="data-heading" className="mt-8">
          <h2 id="data-heading" className="text-2xl font-bold">
            Where the data comes from
          </h2>
          <p className="mt-3 leading-relaxed">
            All data is made up. The diary starts with about 20 sample entries
            for a made-up person, “Sam, 58”. For now, anything you add is saved
            only in this browser on this device, and nothing is sent to a
            server. The app does not ask for a name, date of birth, contact
            details, location or diagnosis. Please do not enter real health
            information.
          </p>
        </section>

        <Link to="/app" className={`mt-10 ${primaryButton}`}>
          Go to your diary
        </Link>
      </div>
    </main>
  )
}

export default AboutPage
