# Kids Escala — Lírio Parelheiros

Sistema de escala mensal para o ministério kids da Igreja Lírio Parelheiros.

---

## 🚀 Deploy no GitHub Pages — Passo a Passo

### 1. Criar o repositório no GitHub

1. Acesse [github.com](https://github.com) e faça login
2. Clique em **"New repository"**
3. Nome do repositório: `kids-escala` (exatamente assim, em minúsculas)
4. Deixe como **Public**
5. **Não marque** nenhuma opção extra (sem README, sem .gitignore)
6. Clique em **"Create repository"**

---

### 2. Ajustar o nome do repositório no Vite

Abra o arquivo `vite.config.js` e confirme que o `base` bate com o nome do repositório:

```js
base: '/kids-escala/',  // ← deve ser igual ao nome do seu repositório
```

Se o repositório se chamar diferente (ex: `escala-kids`), troque aqui também.

---

### 3. Subir o projeto pelo terminal

Abra o terminal dentro da pasta `kids-escala` e rode os comandos abaixo **um por vez**:

```bash
# Inicializa o git
git init

# Adiciona todos os arquivos
git add .

# Cria o primeiro commit
git commit -m "primeiro deploy"

# Aponta para o repositório que você criou (troque SEU_USUARIO pelo seu usuário do GitHub)
git remote add origin https://github.com/SEU_USUARIO/kids-escala.git

# Envia para o GitHub
git push -u origin main
```

---

### 4. Ativar o GitHub Pages

1. No seu repositório no GitHub, clique em **Settings**
2. No menu lateral esquerdo, clique em **Pages**
3. Em **"Branch"**, selecione `gh-pages` e clique **Save**

> O GitHub Actions vai buildar e criar a branch `gh-pages` automaticamente após o push. Pode levar 1–2 minutos na primeira vez.

---

### 5. Acessar o site

Após o deploy, o site estará disponível em:

```
https://SEU_USUARIO.github.io/kids-escala/
```

---

## 🔄 Como atualizar depois

Sempre que quiser publicar uma nova versão, basta rodar no terminal:

```bash
git add .
git commit -m "descrição da mudança"
git push
```

O GitHub Actions faz o build e atualiza o site automaticamente.

---

## 💻 Rodar localmente

```bash
npm install
npm run dev
```

Acesse em: `http://localhost:5173`
