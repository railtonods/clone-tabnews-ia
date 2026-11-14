"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

// Carregado em um chunk separado: o confete é decorativo e não deve pesar no
// JavaScript inicial nem atrasar a hidratação da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURACAO_MS = 8000;
const ESTILO = { position: "fixed", inset: 0, pointerEvents: "none" };

function lerDimensoes() {
  return { largura: window.innerWidth, altura: window.innerHeight };
}

function Animacao({ aoTerminar }) {
  const [dimensoes, setDimensoes] = useState(lerDimensoes);
  const [gerando, setGerando] = useState(true);

  useEffect(() => {
    function atualizarDimensoes() {
      setDimensoes((anterior) => {
        const atual = lerDimensoes();

        // Evita re-renderizar (e recriar o canvas) quando o tamanho não mudou.
        return anterior.largura === atual.largura &&
          anterior.altura === atual.altura
          ? anterior
          : atual;
      });
    }

    window.addEventListener("resize", atualizarDimensoes, { passive: true });
    const temporizador = setTimeout(() => setGerando(false), DURACAO_MS);

    return () => {
      window.removeEventListener("resize", atualizarDimensoes);
      clearTimeout(temporizador);
    };
  }, []);

  return (
    <Confetti
      width={dimensoes.largura}
      height={dimensoes.altura}
      numberOfPieces={gerando ? 300 : 0}
      recycle={gerando}
      gravity={0.15}
      style={ESTILO}
      onConfettiComplete={aoTerminar}
    />
  );
}

export default function Confete() {
  const [estado, setEstado] = useState("inicial");

  useEffect(() => {
    // Quem prefere menos animação não baixa o chunk nem paga pela animação.
    const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)");

    setEstado(semAnimacao.matches ? "encerrado" : "animando");
  }, []);

  // Ao terminar, o componente é desmontado: libera o canvas em tela cheia, o
  // listener de resize e o loop de animação.
  const encerrar = useCallback(() => setEstado("encerrado"), []);

  return estado === "animando" ? <Animacao aoTerminar={encerrar} /> : null;
}
