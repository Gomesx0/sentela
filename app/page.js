"use client";

import { useEffect, useRef, useState } from "react";

// cada botão corresponde a um género
const humores = [
  { texto: "Feliz", genero: "Comedy" },
  { texto: "Triste", genero: "Family" },
  { texto: "Quero ação", genero: "Action" },
  { texto: "Quero pensar", genero: "Mystery" },
  { texto: "Romântico", genero: "Romance" },
  { texto: "Quero sustos", genero: "Horror" },
  { texto: "Aventureiro", genero: "Adventure" },
  { texto: "Relaxado", genero: "Animation" },
];

// nomes das categorias do menu
const categorias = { Drama: "Drama", Comedy: "Comédia", Action: "Ação", Horror: "Terror", Family: "Para toda a família", Mystery: "Mistério" };

// vai buscar o código do vídeo ao link do youtube
function idDoVideo(link) {
  return link?.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];
}

// o filme grande do início, com o trailer no fundo
function Destaque({ filme }) {
  const [comSom, setComSom] = useState(false);
  const video = useRef(null);
  const id = idDoVideo(filme.trailer);

  // manda o youtube ligar ou desligar o som, sem recomeçar o vídeo
  function trocarSom() {
    const ordem = JSON.stringify({ event: "command", func: comSom ? "mute" : "unMute", args: [] });
    video.current.contentWindow.postMessage(ordem, "https://www.youtube-nocookie.com");
    setComSom(!comSom);
  }

  return (
    <section style={{ position: "relative", height: "80vh", minHeight: 420, overflow: "hidden", background: `url(${filme.imagem}) center / cover` }}>
      {id && (
        <iframe
          ref={video}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&enablejsapi=1`}
          title={filme.title}
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ position: "absolute", top: "50%", left: "50%", width: "max(100%, 143vh)", aspectRatio: "16 / 9", transform: "translate(-50%, -50%) scale(1.25)", border: 0, pointerEvents: "none" }}
        />
      )}

      {/* sombras para se conseguir ler o texto */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-start", padding: 50, textAlign: "left", background: "linear-gradient(to top, #0f1222, transparent 55%), linear-gradient(to right, #0f1222cc, transparent 60%)" }}>
        <h1 style={{ fontSize: 48, margin: 0, maxWidth: 650 }}>{filme.title}</h1>
        <p>⭐ {filme.nota ?? "sem nota"} · {filme.year}</p>
        <p style={{ maxWidth: 560, lineHeight: 1.5, marginTop: 0 }}>{filme.descricao}</p>
      </div>

      {/* botão do som */}
      {id && (
        <button
          onClick={trocarSom}
          style={{ position: "absolute", right: 40, bottom: 50, padding: "12px 22px", fontFamily: "inherit", fontSize: 15, color: "white", borderRadius: 30, border: "1px solid #ffb547", background: "#0f1222aa", cursor: "pointer" }}
        >
          {comSom ? "Desligar som" : "Ligar som"}
        </button>
      )}
    </section>
  );
}

// a mini janela: o trailer fica por trás e o texto por cima
function MiniJanela({ filme, posicao }) {
  const id = idDoVideo(filme.trailer);

  return (
    <div style={{ position: "absolute", top: -45, width: 520, height: 420, overflow: "hidden", borderRadius: 12, background: "#151a2e", boxShadow: "0 16px 50px black", zIndex: 10, ...posicao }}>
      {id && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0`}
          title={filme.title}
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ position: "absolute", top: -60, left: -113, width: 746, height: 540, border: 0, pointerEvents: "none" }}
        />
      )}

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "90px 20px 18px", textAlign: "left", background: "linear-gradient(transparent, #0f1222 60%)" }}>
        <strong style={{ fontSize: 24 }}>{filme.title}</strong>
        <p style={{ fontSize: 15, margin: "6px 0" }}>
          ⭐ Nota: {filme.nota ?? "sem nota"} · {filme.year}
          {filme.duracao ? ` · ${filme.duracao} min` : ""}
        </p>
        <p style={{ fontSize: 14, color: "#ffb547", margin: "6px 0" }}>{filme.generos?.join(" · ")}</p>
        {/* mostra só 4 linhas da descrição */}
        <p style={{ fontSize: 15, lineHeight: 1.4, margin: 0, display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {filme.descricao || "Sem descrição."}
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  // que página é: início, filmes, séries ou uma categoria
  const [pagina, setPagina] = useState(null);
  const [destaque, setDestaque] = useState(null);
  const [filmes, setFilmes] = useState([]);
  const [mensagem, setMensagem] = useState("");
  // o filme com o cursor em cima e onde abrir a janela
  const [emCima, setEmCima] = useState(null);
  const [posicao, setPosicao] = useState({});
  // o botão que está escolhido
  const [escolhido, setEscolhido] = useState("");

  async function escolher(genero) {
    const tipo = new URLSearchParams(window.location.search).get("tipo") || "movie";

    setEscolhido(genero);
    setFilmes([]);
    setMensagem("A procurar...");

    const resposta = await fetch(`/api/filmes?genero=${genero}&tipo=${tipo}`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      setMensagem(dados.erro);
      return;
    }

    setFilmes(dados);
    setMensagem("");
  }

  // quando a página abre, vemos o que veio no endereço
  useEffect(() => {
    const endereco = new URLSearchParams(window.location.search);
    const genero = endereco.get("genero");
    const tipo = endereco.get("tipo");
    setPagina({ genero, tipo });

    if (genero || tipo) {
      // nos filmes e séries já aparecem recomendações, mesmo sem escolher humor
      escolher(genero || "");
    } else {
      fetch("/api/destaque")
        .then((r) => (r.ok ? r.json() : null))
        .then(setDestaque);
    }
  }, []);

  // vê onde está o filme no ecrã, para a janela não sair para fora
  function abrirJanela(evento, id) {
    const lugar = evento.currentTarget.getBoundingClientRect();

    if (lugar.left < 200) setPosicao({ left: 0 });
    else if (window.innerWidth - lugar.right < 200) setPosicao({ right: 0 });
    else setPosicao({ left: -150 });

    setEmCima(id);
  }

  const botao = { fontFamily: "inherit", padding: "12px 26px", fontSize: 17, cursor: "pointer", border: "1px solid #2e3658", borderRadius: 30 };
  const semCartaz = { width: 220, height: 330, borderRadius: 8, background: "#1a1f36", display: "flex", alignItems: "center", justifyContent: "center" };

  // o título muda conforme a página
  let titulo = "Como te sentes hoje?";
  if (pagina?.tipo === "movie") titulo = "Que filme te apetece?";
  if (pagina?.tipo === "tv_series") titulo = "Que série te apetece?";
  if (pagina?.genero) titulo = categorias[pagina.genero] || pagina.genero;

  return (
    <main style={{ minHeight: "100vh", background: "#0f1222", color: "white", textAlign: "center", paddingBottom: 120 }}>
      {destaque && <Destaque filme={destaque} />}

      <div style={{ padding: "40px 40px 0" }}>
        <p style={{ fontSize: 28, color: "#ddd", marginTop: 0, marginBottom: 28 }}>{titulo}</p>

        {/* nas categorias não há botões de humor */}
        {!pagina?.genero && (
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
            {humores.map((humor) => (
              <button
                key={humor.genero}
                style={{ ...botao, background: escolhido === humor.genero ? "#ffb547" : "#1a1f36", color: escolhido === humor.genero ? "#0f1222" : "white" }}
                onClick={() => escolher(humor.genero)}
              >
                {humor.texto}
              </button>
            ))}
          </div>
        )}

        <p style={{ margin: "24px 0" }}>{mensagem}</p>

        {/* os cartazes, lado a lado */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 32, rowGap: 48, marginTop: 30 }}>
          {filmes.map((filme) => (
            <div key={filme.id} style={{ width: 220, position: "relative" }} onMouseEnter={(evento) => abrirJanela(evento, filme.id)} onMouseLeave={() => setEmCima(null)}>
              {emCima === filme.id && <MiniJanela filme={filme} posicao={posicao} />}

              {filme.cartaz ? (
                <img src={filme.cartaz} alt={filme.title} width={220} height={330} style={{ objectFit: "cover", borderRadius: 8 }} />
              ) : (
                <div style={semCartaz}>Sem cartaz</div>
              )}

              <p style={{ marginTop: 12, fontSize: 15, color: "#ccc" }}>
                {filme.title} ({filme.year})
              </p>
            </div>
          ))}
        </div>

        <p style={{ marginTop: 60, color: "#777" }}>
          <small>
            Dados: <a href="https://www.watchmode.com" style={{ color: "#ffb547" }}>Watchmode</a>
          </small>
        </p>
      </div>
    </main>
  );
}