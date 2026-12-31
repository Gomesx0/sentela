// vai buscar filmes e séries à Watchmode.
// isto corre no servidor, por isso a chave nunca chega ao browser.

const API = "https://api.watchmode.com/v1";

// guardamos cada resposta durante um dia, para gastar menos créditos
const UM_DIA = { next: { revalidate: 86400 } };

export async function GET(pedido) {
  const pesquisa = new URL(pedido.url).searchParams;
  const genero = pesquisa.get("genero");
  // só aceitamos dois tipos: séries ou filmes
  const tipo = pesquisa.get("tipo") === "tv_series" ? "tv_series" : "movie";
  const chave = process.env.WATCHMODE_KEY;

  // sem género, são as recomendações: os populares de todos os géneros
  let filtro = "";

  if (genero) {
    // precisamos da lista de géneros para saber o número do que queremos
    const respostaGeneros = await fetch(`${API}/genres/?apiKey=${chave}`, UM_DIA);
    if (!respostaGeneros.ok) {
      return Response.json({ erro: "A Watchmode não respondeu. Confirma a chave." }, { status: 500 });
    }
    const generos = await respostaGeneros.json();
    const encontrado = generos.find((g) => g.name === genero);
    if (!encontrado) {
      return Response.json({ erro: "Esse género não existe." }, { status: 400 });
    }
    filtro = `&genres=${encontrado.id}`;
  }

  // os 30 mais populares
  const resposta = await fetch(
    `${API}/list-titles/?apiKey=${chave}&types=${tipo}${filtro}&sort_by=popularity_desc&limit=30`,
    UM_DIA
  );
  if (!resposta.ok) {
    return Response.json({ erro: "Não consegui ir buscar os resultados." }, { status: 500 });
  }
  const dados = await resposta.json();

  // baralhamos a lista e ficamos só com 14
  const sorteados = dados.titles.sort(() => Math.random() - 0.5).slice(0, 14);

  // a lista só traz o básico, por isso pedimos os detalhes de cada um
  const filmes = await Promise.all(
    sorteados.map(async (filme) => {
      const r = await fetch(`${API}/title/${filme.id}/details/?apiKey=${chave}`, UM_DIA);
      const detalhes = r.ok ? await r.json() : {};

      return {
        id: filme.id,
        title: filme.title,
        year: filme.year,
        cartaz: detalhes.posterMedium || detalhes.poster,
        trailer: detalhes.trailer,
        descricao: detalhes.plot_overview,
        nota: detalhes.user_rating,
        duracao: detalhes.runtime_minutes,
        generos: detalhes.genre_names,
      };
    })
  );

  return Response.json(filmes);
}