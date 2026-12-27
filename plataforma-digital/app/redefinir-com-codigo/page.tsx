"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import PaisleyCantos from "@/components/PaisleyCantos";

/**
 * Alternativa ao link por e-mail: a admin já tem o código de acesso de cada
 * cliente pronto no painel (gerado automaticamente a cada venda) e manda esse
 * código pelo WhatsApp/e-mail. Aqui a cliente troca o código por uma sessão
 * válida (supabase.auth.verifyOtp) e já define a nova senha — sem precisar
 * saber a senha antiga, e sem depender de clicar num link que pode expirar,
 * quebrar no preview do WhatsApp ou aparecer como "já utilizado".
 */
export default function RedefinirComCodigoPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 8) {
      setErro("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (senha !== confirmar) {
      setErro("As senhas não coincidem.");
      return;
    }
    setCarregando(true);
    // O código pode ter sido gerado como "recovery" (cliente já existia) ou
    // "invite" (cliente nova, primeiro acesso) — tenta os dois, já que não dá
    // pra saber qual foi usado só olhando pro código.
    let resultado = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: codigo.trim(),
      type: "recovery",
    });
    if (resultado.error) {
      resultado = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: codigo.trim(),
        type: "invite",
      });
    }
    if (resultado.error || !resultado.data.session) {
      setCarregando(false);
      setErro("E-mail ou código incorretos, ou o código expirou. Confira com quem te enviou o código.");
      return;
    }
    // Garante que o cliente já está usando a sessão recém-criada antes de
    // tentar trocar a senha — sem isso, a chamada seguinte pode disparar
    // antes do token novo estar realmente ativo, e falhar com 401.
    const { error: erroSessao } = await supabase.auth.setSession({
      access_token: resultado.data.session.access_token,
      refresh_token: resultado.data.session.refresh_token,
    });
    if (erroSessao) {
      setCarregando(false);
      setErro("Não consegui confirmar seu acesso. Tente novamente.");
      return;
    }
    const { error: erroSenha } = await supabase.auth.updateUser({ password: senha });
    setCarregando(false);
    if (erroSenha) {
      setErro("Não consegui salvar a nova senha. Tente novamente.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <PaisleyCantos />
      <div className="card" style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
        <h1 style={{ fontSize: "1.4rem" }}>Redefinir com código</h1>
        <p style={{ marginTop: 0, marginBottom: 24, opacity: 0.75, fontSize: "0.92rem" }}>
          Informe o e-mail da sua conta e o código de acesso que você recebeu, e
          já defina sua nova senha.
        </p>
        {erro && <div className="alerta alerta-erro">{erro}</div>}
        <form onSubmit={enviar}>
          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="campo">
            <label htmlFor="codigo">Código de acesso</label>
            <input
              id="codigo"
              type="text"
              required
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              autoComplete="one-time-code"
              inputMode="numeric"
            />
          </div>
          <div className="campo">
            <label htmlFor="senha">Nova senha</label>
            <input
              id="senha"
              type="password"
              required
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="campo">
            <label htmlFor="confirmar">Confirmar nova senha</label>
            <input
              id="confirmar"
              type="password"
              required
              minLength={8}
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <button className="btn btn-laranja" style={{ width: "100%" }} disabled={carregando}>
            {carregando ? "Salvando…" : "Salvar nova senha e entrar"}
          </button>
        </form>
        <p style={{ marginTop: 18, fontSize: "0.88rem", textAlign: "center" }}>
          <Link href="/login">Voltar ao login</Link>
        </p>
      </div>
    </main>
  );
}
