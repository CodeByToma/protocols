export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 font-sans text-zinc-900">
      <main className="flex w-full max-w-lg flex-col items-center gap-8 text-center">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          CodeByToma
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          protocols
        </h1>
        <p className="text-lg leading-relaxed text-zinc-600">
          Modèle open source Next.js prêt à déployer sur le VPS CodeByToma.
        </p>
        <a
          href="https://codebytoma.fr"
          className="rounded-md bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
        >
          Voir codebytoma.fr
        </a>
      </main>
    </div>
  );
}
