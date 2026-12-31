"use client";

import { useState } from "react";

// os que não têm link ainda não fazem nada
const principais = [
  { nome: "Início", link: "/" },
  { nome: "Séries", link: "/?tipo=tv_series" },
  { nome: "Filmes", link: "/?tipo=movie" },
  { nome: "Novidades" },
  { nome: "A minha lista" },
];

const categorias = [
  { nome: "Drama", genero: "Drama" },
  { nome: "Comédia", genero: "Comedy" },
  { nome: "Ação", genero: "Action" },
  { nome: "Terror", genero: "Horror" },
  { nome: "Para toda a família", genero: "Family" },
  { nome: "Mistério", genero: "Mystery" },
];

// desenha um ícone só com linhas
function Icone({ nome }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label={nome}>
      {nome === "pesquisar" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.5-4.5" />
        </>
      )}
      {nome === "lista" && <path d="M6 3h12v18l-6-4-6 4z" />}
      {nome === "perfil" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </>
      )}
    </svg>
  );
}

export default function Menu() {
  // diz se o menu do lado está aberto ou fechado
  const [aberto, setAberto] = useState(false);

  const botaoSimples = { background: "none", border: 0, color: "white", fontSize: 26, cursor: "pointer" };
  const logo = { color: "#ffb547", fontSize: 28, fontWeight: "bold", letterSpacing: 2, textDecoration: "none" };
  const link = { display: "block", width: "fit-content", margin: "16px 0", textDecoration: "none" };

  return (
    <>
      {/* a barra de cima */}
      <header style={{ position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", gap: 16, padding: "14px 40px", background: "linear-gradient(#0f1222 60%, transparent)" }}>
        <button style={botaoSimples} onClick={() => setAberto(true)} aria-label="Abrir menu">☰</button>
        <a href="/" style={logo}>SENTELA</a>

        <span style={{ marginLeft: "auto", display: "flex", gap: 28 }}>
          <Icone nome="pesquisar" />
          <Icone nome="lista" />
          <Icone nome="perfil" />
        </span>
      </header>

      {/* o menu do lado, por cima da página */}
      {aberto && (
        <div
          onClick={() => setAberto(false)}
          style={{ position: "fixed", inset: 0, zIndex: 200, overflowY: "auto", padding: "14px 40px", color: "white", background: "linear-gradient(to right, #0f1222 25%, rgba(15, 18, 34, 0.75))" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button style={botaoSimples} aria-label="Fechar menu">✕</button>
            <span style={logo}>SENTELA</span>
          </div>

          <div style={{ marginTop: 40 }}>
            {principais.map((item) => (
              <a key={item.nome} href={item.link} style={{ ...link, fontSize: 24, color: item.link ? "#ddd" : "#666" }}>
                {item.nome}
              </a>
            ))}

            <hr style={{ width: 150, margin: "24px 0", border: 0, borderTop: "1px solid #444" }} />

            {categorias.map((item) => (
              <a key={item.genero} href={`/?genero=${item.genero}`} style={{ ...link, fontSize: 19, color: "#999" }}>
                {item.nome}
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}