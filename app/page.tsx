import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-6 text-black">
      <div className="mx-auto max-w-3xl rounded bg-white p-8 shadow">
        <h1 className="mb-4 text-3xl font-bold">
          Mini Lead Distribution System
        </h1>

        <p className="mb-6 text-gray-700">
          Book My Packers assessment project with lead submission, automatic provider allocation,
          dashboard updates, quota handling, and webhook testing.
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/request-service" className="rounded bg-blue-600 p-4 text-center text-white">
            Request Service
          </Link>

          <Link href="/dashboard" className="rounded bg-green-600 p-4 text-center text-white">
            Provider Dashboard
          </Link>

          <Link href="/test-tools" className="rounded bg-yellow-600 p-4 text-center text-white">
            Test Tools
          </Link>
        </div>
      </div>
    </main>
  );
}