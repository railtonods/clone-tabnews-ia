import { Suspense } from "react";

import Confete from "./confete";

// A contagem de conteúdos não precisa ser exata ao segundo: a página é
// pré-renderizada e revalidada em segundo plano, então a visita não espera
// pela API do TabNews.
export const revalidate = 300;

const TEMPO_LIMITE_MS = 3000;

async function buscarTotalDeConteudos() {
  const resposta = await fetch(
    "https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1&strategy=new",
    { next: { revalidate }, signal: AbortSignal.timeout(TEMPO_LIMITE_MS) },
  );

  if (!resposta.ok) {
    throw new Error(`A API do TabNews respondeu com status ${resposta.status}`);
  }

  const cabecalho = resposta.headers.get("x-pagination-total-rows");
  const total = Number(cabecalho);

  if (cabecalho === null || !Number.isFinite(total)) {
    throw new Error("A API do TabNews não informou o total de conteúdos");
  }

  return total;
}

async function TotalDeConteudos() {
  let total = null;

  try {
    total = await buscarTotalDeConteudos();
  } catch (erro) {
    console.error("Não foi possível obter o total de conteúdos:", erro);
  }

  if (total === null) {
    return "Não foi possível carregar o total de conteúdos publicados no TabNews.";
  }

  return (
    <>
      <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos já publicados
      no TabNews
    </>
  );
}

export default function Home() {
  return (
    <>
      <Confete />
      <main>
        <h1>Em Construção</h1>
        <p className="frase">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto.
        </p>
        {/* A contagem fica em um limite de Suspense para que o texto principal
            apareça mesmo enquanto a API do TabNews responde. */}
        <p className="total">
          <Suspense fallback={<span className="total-carregando" />}>
            <TotalDeConteudos />
          </Suspense>
        </p>
        <a
          className="link"
          href="https://www.tabnews.com.br"
          target="_blank"
          rel="noopener noreferrer"
        >
          Acessar o TabNews oficial
        </a>
      </main>
    </>
  );
}
