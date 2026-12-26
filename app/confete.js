"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

// Carregado em um chunk separado: o confete é decorativo e não deve pesar no
// JavaScript inicial nem atrasar a hidratação da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURACAO_MS = 8000;
const ESTILO = { position: "fixed", inset: 0, pointerEvents: "none" };

const CONSULTA_SEM_ANIMACAO = "(prefers-reduced-motion: reduce)";

function lerDimensoes() {
  return { largura: window.innerWidth, altura: window.innerHeight };
}

function assinarPreferencia(aoMudar) {
  const consulta = window.matchMedia(CONSULTA_SEM_ANIMACAO);

  consulta.addEventListener("change", aoMudar);

  return () => consulta.removeEventListener("change", aoMudar);
}

function lerPreferencia() {
  return window.matchMedia(CONSULTA_SEM_ANIMACAO).matches;
}

// No servidor não dá para consultar a preferência, então assumimos que ela
// existe: o HTML inicial nunca traz o confete e o chunk só é baixado depois da
// hidratação, se o browser confirmar que a animação é bem-vinda.
function lerPreferenciaNoServidor() {
  return true;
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
  // Quem prefere menos animação não baixa o chunk nem paga pela animação.
  const semAnimacao = useSyncExternalStore(
    assinarPreferencia,
    lerPreferencia,
    lerPreferenciaNoServidor,
  );
  const [encerrado, setEncerrado] = useState(false);

  // Ao terminar, o componente é desmontado: libera o canvas em tela cheia, o
  // listener de resize e o loop de animação.
  const encerrar = useCallback(() => setEncerrado(true), []);

  if (semAnimacao || encerrado) {
    return null;
  }

  return <Animacao aoTerminar={encerrar} />;
}
