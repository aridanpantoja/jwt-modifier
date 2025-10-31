"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle, Copy } from "lucide-react";

interface JWTResult {
  newJWT: string;
  payload: Record<string, any>;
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

  const base64UrlDecode = (str: string): any => {
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }
    return JSON.parse(atob(base64));
  };

  const base64UrlEncode = (obj: any) => {
    const str = JSON.stringify(obj);
    return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  };

  const stringToArrayBuffer = (str: string) => {
    const encoder = new TextEncoder();
    return encoder.encode(str);
  };

  const arrayBufferToBase64Url = (buffer: any) => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  };

  const hmacSha256 = async (message: string, secret: string) => {
    const key = await crypto.subtle.importKey(
      "raw",
      stringToArrayBuffer(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      stringToArrayBuffer(message)
    );
    return arrayBufferToBase64Url(signature);
  };

  const generateNewJWT = async () => {
    try {
      setError("");
      setResult(null);
      setCopied(false);

      if (!jwt || !secret) {
        setError("Por favor, preencha o JWT e o secret.");
        return;
      }

      const parts = jwt.trim().split(".");
      if (parts.length !== 3) {
        setError("JWT inválido. Deve ter 3 partes separadas por pontos.");
        return;
      }

      const header = base64UrlDecode(parts[0]);
      const payload = base64UrlDecode(parts[1]);

      // Modifica a expiração
      const expValue = newExp === "" ? 0 : parseInt(newExp, 10);
      payload.exp = expValue;

      // Reconstrói o JWT
      const newHeader = base64UrlEncode(header);
      const newPayload = base64UrlEncode(payload);
      const message = `${newHeader}.${newPayload}`;

      const signature = await hmacSha256(message, secret);
      const newJWT = `${message}.${signature}`;

      const now = Math.floor(Date.now() / 1000);
      const isExpired = expValue < now;

      setResult({
        newJWT,
        payload,
        isExpired,
        expValue,
        now,
      });
    } catch {
      setError(`Erro ao gerar JWT`);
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
