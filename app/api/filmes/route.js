const API = "https://api.watchmode.com/v1";

export async function GET(pedido) {
  const genero = new URL(pedido.url).searchParams.get("genero");
  const chave = process.env.WATCHMODE_KEY;

  // primeiro pedimos a lista de géneros, para saber o número do que queremos
  const respostaGeneros = await fetch(`${API}/genres/?apiKey=${chave}`);
  if (!respostaGeneros.ok) {
    return Response.json({ erro: "A Watchmode não respondeu. Confirma a chave." }, { status: 500 });
  }
  const generos = await respostaGeneros.json();
  const encontrado = generos.find((g) => g.name === genero);
  if (!encontrado) {
    return Response.json({ erro: "Esse género não existe." }, { status: 400 });
  }

  // depois pedimos 5 filmes desse género
  const resposta = await fetch(
    `${API}/list-titles/?apiKey=${chave}&types=movie&genres=${encontrado.id}&sort_by=popularity_desc&limit=5`
  );
  if (!resposta.ok) {
    return Response.json({ erro: "Não consegui ir buscar os filmes." }, { status: 500 });
  }
  const dados = await resposta.json();
  return Response.json(dados.titles);
}