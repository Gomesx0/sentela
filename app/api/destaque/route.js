// escolhe um filme popular com trailer para aparecer em grande no início

const API = "https://api.watchmode.com/v1";
const UM_DIA = { next: { revalidate: 86400 } };

export async function GET() {
  const chave = process.env.WATCHMODE_KEY;

  const resposta = await fetch(`${API}/list-titles/?apiKey=${chave}&types=movie&sort_by=popularity_desc&limit=8`, UM_DIA);
  if (!resposta.ok) return Response.json({ erro: "Sem destaque." }, { status: 500 });
  const dados = await resposta.json();

  // baralhamos os 8 e ficamos com o primeiro que tiver trailer
  const baralhados = dados.titles.sort(() => Math.random() - 0.5);

  for (const filme of baralhados) {
    const r = await fetch(`${API}/title/${filme.id}/details/?apiKey=${chave}`, UM_DIA);
    const detalhes = r.ok ? await r.json() : {};

    if (detalhes.trailer) {
      return Response.json({
        title: filme.title,
        year: filme.year,
        imagem: detalhes.backdrop || detalhes.posterLarge || detalhes.poster,
        trailer: detalhes.trailer,
        descricao: detalhes.plot_overview,
        nota: detalhes.user_rating,
      });
    }
  }

  return Response.json({ erro: "Nenhum filme com trailer." }, { status: 404 });
}