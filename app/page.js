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

      {filmes.map((filme) => (
        <p key={filme.id}>
          {filme.title} ({filme.year})
        </p>
      ))}

      <p>
        <small>
          Dados: <a href="https://www.watchmode.com">Watchmode</a>
        </small>
      </p>
    </main>
  );
}