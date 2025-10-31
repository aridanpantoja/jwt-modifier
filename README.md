Aqui está uma proposta de `README.md` para o seu projeto, seguindo todas as suas especificações.

---

# Editor de Expiração de JWT (Next.js)

Um editor de JWT simples e rápido construído em Next.js 16, focado em desenvolvedores que precisam decodificar, modificar o tempo de expiração (`exp`) e re-assinar um JSON Web Token (JWT) durante testes e desenvolvimento.

## 🚀 Visão Geral

Durante o desenvolvimento de aplicações que utilizam autenticação baseada em JWT, é comum precisarmos testar cenários com tokens expirados ou tokens com longa duração. Esta ferramenta elimina a necessidade de fazer login repetidamente para gerar novos tokens.

Basta colar seu token atual, fornecer o segredo de assinatura e definir um novo tempo de expiração.

## ✨ Funcionalidades

- **Decodificar:** Decodifica o _payload_ do JWT para visualização.
- **Modificar Expiração:** Permite definir um novo tempo de expiração (ex: 1 hora, 7 dias, etc.).
- **Re-assinar:** Gera um novo token válido com o `payload` atualizado e a nova expiração, assinado com o segredo fornecido.
- **Interface Limpa:** Construído com Next.js, focado na simplicidade e rapidez de uso.

## Warning ⚠️ Aviso de Segurança

Esta ferramenta foi criada **exclusivamente para ambientes de desenvolvimento e teste.**

**NUNCA** utilize esta ferramenta em um ambiente de produção ou cole segredos (`secrets`) de produção nela, especialmente se estiver hospedada publicamente. O manuseio de segredos deve ser feito com extremo cuidado.

## 💻 Tech Stack

- **Framework:** Next.js 16
- **Linguagem:** TypeScript
- **Gerenciador de Pacotes:** pnpm

---

## ⚙️ Começando (Rodando Localmente)

Siga os passos abaixo para clonar e rodar o projeto em sua máquina local.

### Pré-requisitos

- Node.js (v18 ou superior)
- [pnpm](https://pnpm.io/installation) (Gerenciador de pacotes)

Se você não tiver o `pnpm` instalado, pode instalá-lo globalmente com:

```bash
npm install -g pnpm
```

### Instalação

1.  **Clone o repositório:**

    ```bash
    git clone https://github.com/aridanpantoja/jwt-modifier.git
    ```

2.  **Entre no diretório do projeto:**

    ```bash
    cd SEU-REPOSITORIO
    ```

3.  **Instale as dependências com `pnpm`:**

    ```bash
    pnpm install
    ```

### Rodando o Servidor de Desenvolvimento

1.  **Inicie a aplicação:**

    ```bash
    pnpm dev
    ```

2.  **Acesse no navegador:**
    Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver a aplicação rodando.

## 📋 Como Usar

A interface é dividida em três partes principais:

1.  **Token JWT Atual:**

    - Cole o seu token JWT completo (mesmo que esteja expirado) na área de texto designada.

2.  **Segredo de Assinatura (Secret):**

    - **Este é o ponto mais importante.** Você deve fornecer o segredo (ou chave privada) exato que foi usado para assinar o token originalmente.
    - Se o segredo estiver incorreto, a verificação falhará e um novo token não poderá ser validado.

3.  **Nova Expiração:**

    - Defina o novo tempo de expiração desejado em ms

Após preencher os três campos, clique em "Gerar Novo Token". O novo JWT assinado aparecerá na área de resultado, pronto para ser copiado.
