import ConfettiCelebration from "./ConfettiCelebration";

// Página estática regenerada em segundo plano (ISR) a cada 60s.
export const revalidate = 60;

async function getTotalPublishedContents() {
  try {
    const response = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1&strategy=new",
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(3000),
      },
    );

    if (!response.ok) {
      return null;
    }

    const totalHeader = response.headers.get("x-pagination-total-rows");
    const total = Number.parseInt(totalHeader ?? "", 10);

    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const totalContents = await getTotalPublishedContents();
  const formattedTotal =
    totalContents !== null
      ? totalContents.toLocaleString("pt-BR")
      : "Indisponível no momento";

  return (
    <>
      <ConfettiCelebration />
      <main className="construction-main">
        <section
          className="construction-card"
          aria-labelledby="construction-heading"
        >
          <span className="status-badge">Página em construção</span>
          <p className="brand-title">TabNews</p>

          <h1 id="construction-heading" className="construction-quote">
            Estamos neste exato momento reconstruindo o TabNews, um lugar na
            internet para quem trabalha com tecnologia e precisa consumir
            conteúdos com valor concreto
          </h1>

          <div className="metrics-box" aria-live="polite">
            <span className="metrics-label">
              Total de conteúdos publicados no TabNews
            </span>
            <strong className="metrics-value">{formattedTotal}</strong>
          </div>

          <a
            href="https://www.tabnews.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="official-link"
          >
            Acessar o site oficial do TabNews
          </a>
        </section>
      </main>
    </>
  );
}
