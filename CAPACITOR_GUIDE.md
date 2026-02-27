# Guia de Instalação e Build do APK Android com Capacitor

Este guia descreve como configurar o Capacitor em seu projeto React/Vite existente para gerar um aplicativo Android (APK).

## Pré-requisitos

Certifique-se de ter instalado em sua máquina:
- **Node.js** (v18 ou superior)
- **Android Studio** (para compilar o APK)
- **Java JDK** (versão compatível com o Android Studio)

## Passo 1: Instalar Dependências do Capacitor

No terminal, na raiz do projeto, execute:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
```

## Passo 2: Inicializar o Capacitor

Inicialize o Capacitor com o nome do app e o ID do pacote (ex: `com.iphonehelp.app`):

```bash
npx cap init "IPhone Help" com.iphonehelp.app --web-dir dist
```

Isso criará o arquivo `capacitor.config.json`.

## Passo 3: Configurar o Build do Vite

O arquivo `vite.config.ts` já está configurado corretamente, mas verifique se a saída do build é a pasta `dist` (padrão do Vite).

Se necessário, ajuste o `capacitor.config.json` para garantir que `webDir` seja `dist`:

```json
{
  "appId": "com.iphonehelp.app",
  "appName": "IPhone Help",
  "webDir": "dist",
  "bundledWebRuntime": false
}
```

## Passo 4: Adicionar a Plataforma Android

Adicione a plataforma Android ao projeto:

```bash
npx cap add android
```

## Passo 5: Build da Aplicação Web

Antes de sincronizar com o Capacitor, você precisa gerar os arquivos estáticos da aplicação web:

```bash
npm run build
```

Isso criará a pasta `dist` com o código compilado.

## Passo 6: Sincronizar com o Android

Copie os arquivos da pasta `dist` para a pasta nativa do Android:

```bash
npx cap sync
```

## Passo 7: Abrir no Android Studio e Gerar o APK

Abra o projeto no Android Studio:

```bash
npx cap open android
```

No Android Studio:
1. Aguarde o Gradle sincronizar o projeto.
2. Para testar em um emulador ou dispositivo conectado, clique no botão **Run** (ícone de Play verde).
3. Para gerar o APK final:
   - Vá em **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
   - O APK será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Dicas Adicionais

- **Ícones do App**: Para gerar ícones nativos automaticamente, você pode usar a ferramenta `@capacitor/assets`.
  ```bash
  npm install @capacitor/assets --save-dev
  npx capacitor-assets generate --android
  ```
- **Live Reload**: Para desenvolvimento com hot-reload no dispositivo:
  1. Descubra seu IP local.
  2. No `capacitor.config.json`, adicione:
     ```json
     "server": {
       "url": "http://SEU_IP_LOCAL:8080",
       "cleartext": true
     }
     ```
  3. Rode `npm run dev -- --host` e depois `npx cap copy` e rode no dispositivo.

---

**Nota:** O arquivo `manifest.json` e as meta tags no `index.html` já foram configurados para suportar PWA (Progressive Web App), permitindo que o app seja instalado também diretamente pelo navegador.
