# Como Iniciar o IRPF Pro Generator V4 🚀

Siga os passos abaixo para rodar a aplicação completa no seu navegador. Como o projeto foi copiado com todas as dependências instaladas, o processo é bem simples!

## 1. Iniciando o Banco de Dados e API (Backend)
O Backend é responsável pelo banco de dados (SQLite), pela validação e cálculos seguros, e pela segurança JWT.

1. Abra um terminal (CMD ou PowerShell).
2. Vá até a pasta do backend:
   ```bash
   cd C:\Users\User\Desktop\irpf-pro-v4\apps\backend
   ```
3. Se for a primeira vez, atualize o banco de dados:
   ```bash
   npm run db:push
   ```
4. Rode a API:
   ```bash
   npm run dev
   ```
5. *Deixe esta janela de terminal aberta.*

---

## 2. Iniciando o Painel do Usuário (Frontend)
O Frontend é a interface visual que você acessa.

1. Abra um **segundo terminal** (mantenha o primeiro aberto rotando o backend).
2. Vá até a pasta do painel:
   ```bash
   cd C:\Users\User\Desktop\irpf-pro-v4\apps\frontend
   ```
3. Rode a interface grádica:
   ```bash
   npm run dev
   ```
4. O servidor iniciará em poucos segundos. Segure a tecla `CTRL` (ou Command) e clique no link `http://localhost:3000` que vai aparecer na tela.

---

## 3. Como Testar
1. Com a sua tela de Login aberta pelo `localhost:3000`, clique em "Não tem uma conta? Crie agora".
2. Invente um CPF e um E-mail fictícios e cadastre uma senha, ex: `Teste123!`.
3. Com a conta criada, faça login.
4. Clique em **+ Nova Declaração (2024)** para gerar o seu rascunho de imposto.
5. Siga o fluxo de preenchimento na barra superior (Identificação, Dependentes, Despesas Médicas, etc.).
6. Veja no canto direito o cálculo de imposto a pagar atualizando em tempo real!
7. Ao final, no painel principal ou dentro do rascunho, clique em **Visualizar PDF** para testar a geração de formulários no formato da Receita Federal.

💡 Em caso de problemas de dependência que faltou importar pelo Copy, rode `npm install` na pasta raiz `C:\Users\User\Desktop\irpf-pro-v4`.
