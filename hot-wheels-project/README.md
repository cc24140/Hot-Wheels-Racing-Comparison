# 🏎️ Hot Wheels Racing - Sistema de Lançamento

Sistema interativo de lançamento de carrinhos Hot Wheels com calculadora de velocidade e histórico de corridas.

## 🚀 Como rodar o projeto

### 1. Instalar dependências
```bash
npm install
```

### 2. Rodar em modo desenvolvimento
```bash
npm start
```

O projeto abrirá automaticamente no navegador em `http://localhost:3000`

### 3. Build para produção
```bash
npm run build
```

## 📦 Dependências principais

- **React** - Biblioteca JavaScript para interfaces
- **Framer Motion** - Animações suaves e interativas  
- **Lucide React** - Ícones modernos

## 🎨 Características

- ✅ Paleta de cores Hot Wheels autêntica
- ✅ Botão de lançamento interativo com animações
- ✅ Histórico completo de lançamentos
- ✅ Simulação de cálculo de velocidade
- ✅ Interface totalmente responsiva
- ✅ Efeitos visuais de velocidade e partículas

## 🔧 Integração com hardware

No arquivo `src/App.js`, localize a função `launchCar()`:

```javascript
// Substitua estas linhas pelos dados do seu sensor
const calculatedVelocity = Math.round((Math.random() * 50 + 80) * 10) / 10;
const calculatedDistance = Math.round((Math.random() * 30 + 40) * 10) / 10;
```

## 📁 Estrutura
```
hot-wheels-racing/
├── public/
│   └── index.html
├── src/
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```
