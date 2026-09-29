export default function CTABanner() {
  return (
    <section id="essai" className="mx-auto max-w-6xl px-6 pb-24 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-hairline px-8 py-16 text-center sm:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "linear-gradient(135deg, #6366F1 0%, #06B6D4 100%)",
          }}
        />
        <div className="relative">
          <h2 className="mx-auto max-w-lg font-serif text-3xl leading-tight text-white sm:text-4xl">
            Prêt à automatiser votre analyse financière ?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/85">
            Rejoignez plus de 500 entreprises qui gagnent du temps chaque
            jour.
          </p>
          <a
            href="#top"
            className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
          >
            Commencer mon essai gratuit de 14 jours
          </a>
        </div>
      </div>
    </section>
  );
}
