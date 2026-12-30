"use client";

import { useState } from "react";

export default function Home() {
  const [humor, setHumor] = useState("");

  const botao = { margin: 8, padding: "12px 20px", fontSize: 18, cursor: "pointer" };

  return (
    <main style={{ textAlign: "center", padding: 60 }}>
      <h1>Sentela</h1>
      <p>Como te sentes hoje?</p>

      <button style={botao} onClick={() => setHumor("comédias")}>😊 Feliz</button>
      <button style={botao} onClick={() => setHumor("filmes reconfortantes")}>😢 Triste</button>
      <button style={botao} onClick={() => setHumor("filmes de ação")}>😎 Quero ação</button>
      <button style={botao} onClick={() => setHumor("mistério e ficção científica")}>🧠 Quero pensar</button>

      {humor && <p>Hoje recomendo: {humor}</p>}
    </main>
  );
}