"use client";

import { useState } from "react";

// cada botão corresponde a um género de filme
const humores = [
  { texto: "😊 Feliz", genero: "Comedy" },
  { texto: "😢 Triste", genero: "Family" },
  { texto: "😎 Quero ação", genero: "Action" },
  { texto: "🧠 Quero pensar", genero: "Mystery" },
];

export default function Home() {
  const [filmes, setFilmes] = useState([]);
  const [mensagem, setMensagem] = useState("");

  async function escolher(genero) {
    setFilmes([]);
    setMensagem("A procurar filmes...");

    const resposta = await fetch(`/api/filmes?genero=${genero}`);
    const dados = await resposta.json();

    if (!resposta.ok) {
      setMensagem(dados.erro);
      return;
    }

    setFilmes(dados);
    setMensagem("");
  }

  const botao = { margin: 8, padding: "12px 20px", fontSize: 18, cursor: "pointer" };

  // caixa cinzenta para os filmes sem imagem
  const semCartaz = {
    width: 180,
    height: 270,
    background: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <main style={{ textAlign: "center", padding: 60 }}>
      <h1>Sentela</h1>
      <p>Como te sentes hoje?</p>

      {humores.map((humor) => (
        <button key={humor.genero} style={botao} onClick={() => escolher(humor.genero)}>
          {humor.texto}
        </button>
      ))}

      <p>{mensagem}</p>

      {/* os filmes aparecem lado a lado, cada um com o seu cartaz */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
        {filmes.map((filme) => (
          <div key={filme.id} style={{ width: 180 }}>
            {filme.cartaz ? (
              <img src={filme.cartaz} alt={filme.title} width={180} height={270} style={{ objectFit: "cover" }} />
            ) : (
              <div style={semCartaz}>Sem cartaz</div>
            )}
            <p>
              {filme.title} ({filme.year})
            </p>
          </div>
        ))}
      </div>

      <p>
        <small>
          Dados: <a href="https://www.watchmode.com">Watchmode</a>
        </small>
      </p>
    </main>
  );
}