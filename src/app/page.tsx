"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle, Copy } from "lucide-react";
import { reassinar, type JWTPayload } from "@/lib/jwt";

interface JWTResult {
  newJWT: string;
  payload: JWTPayload;
  isExpired: boolean;
  expValue: number;
  now: number;
}

const JWTExpirationEditor: React.FC = () => {
  const [jwt, setJwt] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [newExp, setNewExp] = useState<string>("0");
  const [result, setResult] = useState<JWTResult | null>(null);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  const generateNewJWT = async () => {
    try {
      setError("");
      setResult(null);
      setCopied(false);

      if (!jwt || !secret) {
        setError("Por favor, preencha o JWT e o secret.");
        return;
      }

      const expValue = newExp === "" ? 0 : parseInt(newExp, 10);
      const { jwt: newJWT, payload } = await reassinar(jwt, secret, expValue);

      const now = Math.floor(Date.now() / 1000);
      const isExpired = expValue < now;

      setResult({
        newJWT,
        payload,
        isExpired,
        expValue,
        now,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao gerar JWT");
    }
  };

  const copyToClipboard = () => {
    if (result?.newJWT) {
      navigator.clipboard.writeText(result.newJWT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Editor de Expiração JWT
          </h1>
          <p className="text-slate-600 mb-6">
            Modifique o campo exp do seu JWT para testar tokens expirados
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                JWT Token
              </label>
              <textarea
                value={jwt}
                onChange={(e) => setJwt(e.target.value)}
                placeholder="Cole seu JWT aqui..."
                className="w-full p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={5}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Secret Key
              </label>
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Sua chave secreta..."
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Novo valor para exp
              </label>
              <input
                type="number"
                value={newExp}
                onChange={(e) => setNewExp(e.target.value)}
                placeholder="0 para token expirado"
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-slate-500 mt-1">
                Use 0 para token expirado, ou timestamp Unix no passado
              </p>
            </div>

            <button
              onClick={generateNewJWT}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Gerar Novo JWT
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle
                className="text-red-600 flex-shrink-0 mt-0.5"
                size={20}
              />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle
                  className="text-green-600 flex-shrink-0 mt-0.5"
                  size={20}
                />
                <div className="flex-1">
                  <p className="text-green-800 font-semibold">
                    JWT gerado com sucesso!
                  </p>
                  <p className="text-green-700 text-sm mt-1">
                    Status: {result.isExpired ? "🔴 Expirado" : "🟢 Válido"}{" "}
                    (exp: {result.expValue}, now: {result.now})
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Novo JWT
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Copy size={16} />
                    {copied ? "Copiado!" : "Copiar"}
                  </button>
                </div>
                <textarea
                  value={result.newJWT}
                  readOnly
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg font-mono text-sm"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Payload Decodificado
                </label>
                <pre className="p-4 bg-slate-50 border border-slate-300 rounded-lg overflow-x-auto text-sm">
                  {JSON.stringify(result.payload, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JWTExpirationEditor;
