/**
 * Port of views/welcome.blade.php (stock Laravel welcome page; not routed
 * by the Laravel app). Tailwind utility classes in the original were
 * expressed with Bootstrap equivalents so it renders under panjaang.css.
 */
const cards = [
  {
    title: "Documentation",
    href: "https://laravel.com/docs",
    text: "Laravel has wonderful documentation covering every aspect of the framework. Whether you are a newcomer or have prior experience with Laravel, we recommend reading our documentation from beginning to end.",
  },
  {
    title: "Laracasts",
    href: "https://laracasts.com",
    text: "Laracasts offers thousands of video tutorials on Laravel, PHP, and JavaScript development. Check them out, see for yourself, and massively level up your development skills in the process.",
  },
  {
    title: "Laravel News",
    href: "https://laravel-news.com",
    text: "Laravel News is a community driven portal and newsletter aggregating all of the latest and most important news in the Laravel ecosystem, including new package releases and tutorials.",
  },
  {
    title: "Vibrant Ecosystem",
    href: "https://laravel.com/ecosystem",
    text: "Laravel's robust library of first-party tools and libraries, such as Forge, Vapor, Nova, Envoyer, Herd, Cashier, Dusk, Echo, Horizon, Sanctum, Telescope, and more help you take your projects to the next level. Pair them with powerful open source libraries like Laravel Cashier for Stripe, Paddle, and Lemon Squeezy to build your next big idea.",
  },
];

export default function WelcomeView() {
  return (
    <div className="container-fluid py-4">
      <header className="d-flex flex-wrap justify-content-between align-items-center mb-4 px-3">
        <div className="fw-bold fs-4" style={{ color: "#FF2D20" }}>
          Laravel
        </div>
        <nav className="d-flex">
          <a href="/login" className="btn btn-link text-decoration-none text-dark">
            Log in
          </a>
        </nav>
      </header>

      <main className="px-3">
        <div className="row g-4">
          {cards.map((card) => (
            <div className="col-12 col-lg-6" key={card.title}>
              <a
                href={card.href}
                className="d-block h-100 rounded bg-white p-4 shadow-sm text-decoration-none text-dark"
              >
                <h2 className="h5 fw-semibold">{card.title}</h2>
                <p className="mt-3 mb-0 small lh-base">{card.text}</p>
              </a>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-4 text-center small text-muted">Laravel v12 (PHP v8.x)</footer>
    </div>
  );
}
