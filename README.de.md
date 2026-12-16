<p align="center">
  <img src="mj-app/icon-source.png" alt="MJ Coder app icon" width="128">
</p>

<p align="center">
  <img src="docs/art/home.png" alt="MJ Coder desktop home screen">
</p>

<p align="center">
  <strong>Weil mich die anderen Agents tierisch nerven.</strong>
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a> | <a href="README.pt-BR.md">Português</a> | <strong>Deutsch</strong> | <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://github.com/moustafa/mj-framework/releases/latest"><img src="https://img.shields.io/github/v/release/moustafa/mj-framework?style=for-the-badge&label=Download&color=b0b6ff" alt="MJ Coder desktop release"></a>
  <a href="https://github.com/moustafa/mj-framework"><img src="https://img.shields.io/github/stars/moustafa/mj-framework?style=for-the-badge&label=Stars&color=yellow" alt="Star MJ Coder on GitHub"></a>
  <a href="https://github.com/moustafa/mj-framework/releases"><img src="https://img.shields.io/github/downloads/moustafa/mj-framework/total?style=for-the-badge&label=App%20downloads&color=2ecc71" alt="Desktop app downloads"></a>
  <a href="https://www.npmjs.com/package/@moustafa/mjcoder"><img src="https://img.shields.io/npm/dm/@moustafa/mjcoder?style=for-the-badge&label=CLI%20downloads&color=2ecc71" alt="mjcoder npm downloads per month"></a>
  <a href="https://www.npmjs.com/package/@moustafa/mjcoder"><img src="https://img.shields.io/npm/v/@moustafa/mjcoder?style=for-the-badge&label=CLI&color=blue" alt="mjcoder npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL--3.0-blue.svg?style=for-the-badge" alt="AGPL-3.0 License"></a>
  <a href="https://youtube.com/@moustafa"><img src="https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube"></a>
  <a href="https://www.skool.com/moustafa"><img src="https://img.shields.io/badge/Skool-Raid%2B-b0b6ff?style=for-the-badge" alt="Raid+ on Skool"></a>
</p>

<sub>Dies ist eine Übersetzung und kann hinter der englischen Version zurückliegen. Im Zweifel gilt die [englische README](README.md).</sub>

MJ Coder ist ein Coding-Agent für den Desktop, der mehr aus dem KI-Abo herausholt, das du ohnehin bezahlst.

> ⭐ **Wenn dir MJ Coder Zeit oder Geld spart, gib ihm einen Stern.** So finden andere Entwickler das Projekt am ehesten.

## Warum MJ Coder

- **Mehr Arbeit pro Abo.** Der schnellste und sparsamste von 20 Agents, die ich auf demselben Modell gegeneinander antreten ließ. Claude Code verbrauchte für dieselbe Arbeit 169 % mehr.
- **Echter Code statt Raten.** Agent Steroids durchsucht echten, aktuellen Open-Source-Code auf deinem Rechner. Kein MCP-Server mit Rate-Limit, keine Limits.
- **Fertig heißt geprüft.** Ken Autopilot arbeitet weiter, bis alles wirklich verifiziert ist.
- **Sauber veröffentlichen, auch als Einsteiger.** Programmieren ist nur ein Teil. Prüfungen per Klick für Sicherheit, Compliance, Datensicherheit, Barrierefreiheit, Tests und mehr, dazu ein Project-health-Score, damit du nicht wissen musst, wonach du fragen sollst.
- **Deine Abos.** Claude-, ChatGPT-, Kimi-Code-, MiniMax- und MiMo-Pläne, jeder API-Schlüssel oder lokale Modelle.

| Agent              | Zeit für die ganze Suite | Verbrauch pro Suite | Zeit vs. MJ Coder | Verbrauch vs. MJ Coder |
| ------------------ | ------------------------ | ------------------- | ----------------- | ---------------------- |
| **MJ Coder**       | **102 s**                | **$0.014**          |                   |                        |
| Codewhale          | 112 s                    | $0.022              | 10 % langsamer    | 58 % mehr              |
| Goose              | 132 s                    | $0.020              | 29 % langsamer    | 46 % mehr              |
| GitHub Copilot CLI | 136 s                    | $0.025              | 33 % langsamer    | 83 % mehr              |
| Kimi Code          | 138 s                    | $0.024              | 36 % langsamer    | 74 % mehr              |
| Claude Code        | 142 s                    | $0.037              | 39 % langsamer    | 169 % mehr             |
| ForgeCode          | 155 s                    | $0.042              | 52 % langsamer    | 204 % mehr             |
| Dirac              | 160 s                    | $0.029              | 57 % langsamer    | 114 % mehr             |
| Crush              | 165 s                    | $0.037              | 62 % langsamer    | 173 % mehr             |
| Factory Droid      | 167 s                    | $0.025              | 64 % langsamer    | 83 % mehr              |
| Mistral Vibe       | 169 s                    | $0.036              | 66 % langsamer    | 164 % mehr             |
| DeepSeek-Reasonix  | 170 s                    | $0.027              | 67 % langsamer    | 99 % mehr              |
| Oh My Pi           | 170 s                    | $0.031              | 67 % langsamer    | 123 % mehr             |
| Xum                | 172 s                    | $0.041              | 69 % langsamer    | 203 % mehr             |
| Docker Agent       | 173 s                    | $0.021              | 70 % langsamer    | 51 % mehr              |
| Qwen Code          | 177 s                    | $0.049              | 74 % langsamer    | 257 % mehr             |
| Prime Agent        | 190 s                    | $0.029              | 86 % langsamer    | 111 % mehr             |
| Hermes Agent       | 190 s                    | $0.027              | 87 % langsamer    | 100 % mehr             |
| Deep Agents        | 201 s                    | $0.041              | 97 % langsamer    | 198 % mehr             |
| jcode              | 380 s                    | $0.178              | 274 % langsamer   | 1196 % mehr            |

<sub>Tabelle: ein vollständiges Rennen am 4. November 2026. 20 Agents, jeweils in der aktuellen stabilen Version (MJ Coder v0.102.0), 7 Aufgaben, je 5 Durchläufe (700 Durchläufe), alle mit Claude Haiku 5.5 und derselben Thinking-Einstellung. Jeder Agent bekam dieselben Prompts und bei jedem Durchlauf eine frische Kopie des Projekts und lief ohne Extras, MJ Coder eingeschlossen: nur mit dem eigenen eingebauten Prompt und den eigenen Tools, ohne Skills, Plugins, MCP-Server oder eigene Anweisungen. Die Aufgaben nutzen kleine Testprojekte plus eine Frage zur Codebasis von Vite (v8.3.5), sodass kein Agent an seinem eigenen Code arbeitet. Ein Durchlauf zählt nur, wenn versteckte Tests bestehen oder die Antwort richtig ist.</sub>

## Außerdem dabei

- **MJ Goals:** Übergib ein ganzes Ziel, ein Team von Workern zieht es durch.
- **Chat:** Unterhaltungen, die sich an den Kontext erinnern.
- **MJ Motion:** macht aus deinen Ideen Videos.

## Loslegen

1. MJ Coder installieren:

   **macOS (Apple Silicon):** [Neueste Version herunterladen](https://github.com/moustafa/mj-framework/releases/latest) und die `.dmg` öffnen.

   **Windows:** [Neueste Version herunterladen](https://github.com/moustafa/mj-framework/releases/latest) und den `.exe`-Installer ausführen.

   **Linux (x86_64):** [Neueste Version herunterladen](https://github.com/moustafa/mj-framework/releases/latest) und die `.deb` (`sudo apt install ./MJ*.deb`) oder `.rpm` (`sudo dnf install ./MJ*.rpm`) installieren.

   **Entwicklung:** Mit installiertem Node.js, pnpm und den [Tauri-Voraussetzungen](https://v2.tauri.app/start/prerequisites/):

   ```bash
   git clone https://github.com/moustafa/mj-framework.git
   cd mj-framework
   pnpm install
   pnpm build
   pnpm --filter mj-app tauri dev
   ```

2. App öffnen, KI-Anbieter verbinden und Code, Chat oder Motion wählen.

## Mit dem Framework bauen

Du willst die Engine ohne die Desktop-App? Nutze dieselben Pakete in deinen eigenen Apps. Installiere nur, was du brauchst.

- [**@moustafa/mj-ai**](packages/mj-ai/README.md): Mit KI-Anbietern verbinden und Antworten streamen.
- [**@moustafa/mj-agent**](packages/mj-agent/README.md): Agents bauen, die deine Tools nutzen und Aufgaben abarbeiten.
- [**@moustafa/mj-core**](packages/mj-core/README.md): Modellauswahl, Authentifizierung und Erkennung lokaler Modelle.
- [**@moustafa/mjcoder**](packages/mjcoder/README.md): Der Coding-Agent, die Sessions und die Tools hinter App und CLI.

Für deinen eigenen Agent fängst du hier an:

```bash
npm install @moustafa/mj-ai @moustafa/mj-agent
```

Die Paket-Links oben erklären Einrichtung und Nutzung. Lizenziert unter AGPL-3.0: Du kannst darauf aufbauen. Wenn du deine Änderungen verbreitest oder als Netzwerkdienst betreibst, gibst du ihren Quellcode unter derselben Lizenz weiter.

## Mitmachen

Bug-Reports, Ideen und Pull Requests sind willkommen. Lies vorher [CONTRIBUTING.md](CONTRIBUTING.md) und den [Verhaltenskodex](CODE_OF_CONDUCT.md).

## Lern mit mir

Bau mit mir in meiner [Skool-Community](https://www.skool.com/moustafa). Hol dir Hilfe, zeig, woran du arbeitest, und lerne, mehr aus KI herauszuholen.

## Sterne-Verlauf

<a href="https://star-history.com/#moustafa/mj-framework&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=moustafa/mj-framework&amp;type=Date&amp;theme=dark">
    <img alt="Sterne-Verlauf von MJ Coder" src="https://api.star-history.com/svg?repos=moustafa/mj-framework&amp;type=Date">
  </picture>
</a>

<p align="center">Wenn MJ Coder dir hilft, ⭐ gib dem Repo einen Stern, damit mehr Leute es finden.</p>
