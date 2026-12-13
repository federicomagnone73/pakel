<!-- Version: 20261213.192200 -->
# Cloudflare SSH Keygen API & Studio

**Versione:** `20261213.192200`

Servizio serverless basato su **Cloudflare Pages Functions** e **Web Crypto API** per generare coppie di chiavi crittografiche **SSH Ed25519** (`id_ed25519` e `id_ed25519.pub`) destinate all'autenticazione SSH senza password sui server Linux. Include un'interfaccia grafica web (GUI) per generare, visualizzare e scaricare direttamente i due file.

## Caratteristiche principali

- **API REST modulari** nella directory `functions/api/`.
- **Crittografia Ed25519 nativa** eseguita sull'edge di Cloudflare senza dipendenze esterne.
- **Protezione tramite Bearer Token** configurabile via variabile d'ambiente `API_TOKEN`.
- **GUI Web integrata** in `public/` per generare e scaricare immediatamente chiave pubblica e privata.
- **Allineamento rigoroso delle versioni** su tutti i file tramite timestamp `<YYYY><MM><DD>.<HH><mm><ss>`.

## Endpoint disponibili

| Endpoint | Metodi Attivi | Metodi Non Attivi (`405`) | Descrizione |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | `POST`, `PUT`, `PATCH`, `DELETE` | Verifica stato servizio, token e versione |
| `/api/ssh-keygen` | `POST` | `GET`, `PUT`, `PATCH`, `DELETE` | Genera una nuova coppia di chiavi Ed25519 |
