// vai buscar filmes à Watchmode.
// isto corre no servidor, por isso a chave nunca chega ao browser.

const API = "https://api.watchmode.com/v1";

// guardamos cada resposta durante um dia, para gastar menos créditos
const UM_DIA = { next: { revalidate: 86400 } };

export async function GET(pedido) {
  const genero = new URL(pedido.url).searchParams.get("genero");
  const chave = process.env.WATCHMODE_KEY;

  // primeiro a lista de géneros, para saber o número do que queremos
  const respostaGeneros = await fetch(`${API}/genres/?apiKey=${chave}`, UM_DIA);
  if (!respostaGeneros.ok) {
    return Response.json({ erro: "A Watchmode não respondeu. Confirma a chave." }, { status: 500 });
  }
  const generos = await respostaGeneros.json();
  const encontrado = generos.find((g) => g.name === genero);
  if (!encontrado) {
    return Response.json({ erro: "Esse género não existe." }, { status: 400 });
  }

  // depois os 30 filmes mais populares desse género
  const resposta = await fetch(
    `${API}/list-titles/?apiKey=${chave}&types=movie&genres=${encontrado.id}&sort_by=popularity_desc&limit=30`,
    UM_DIA
  );
  if (!resposta.ok) {
    return Response.json({ erro: "Não consegui ir buscar os filmes." }, { status: 500 });
  }
  const dados = await resposta.json();

  // baralhamos a lista e ficamos só com 5
  const sorteados = dados.titles.sort(() => Math.random() - 0.5).slice(0, 5);

  // a lista não traz o cartaz, por isso pedimos os detalhes de cada filme
  const filmes = await Promise.all(
    sorteados.map(async (filme) => {
      const r = await fetch(`${API}/title/${filme.id}/details/?apiKey=${chave}`, UM_DIA);
      const detalhes = r.ok ? await r.json() : {};

      return {
        id: filme.id,
        title: filme.title,
        year: filme.year,
        cartaz: detalhes.posterMedium || detalhes.poster,
      };
    })
  );

  return Response.json(filmes);
}