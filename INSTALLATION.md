<!-- Version: 20261213.192200 -->
# Guida all'Installazione e al Deploy

**Versione:** `20261213.192200`

## Prerequisiti

- Account **Cloudflare** attivo.
- **Node.js** (v18 o superiore) e **Wrangler CLI** installati.

```bash
npm install -g wrangler
wrangler login
```

## 1. Configurazione Locale

1. Estrai l'archivio ZIP del progetto mantenendo la struttura delle cartelle (`public/` e `functions/api/`).
2. Verifica che il file `.dev.vars` nella root del progetto contenga il token di test (non inserito in `public/`, quindi non accessibile via HTTP):

```env
API_TOKEN="cf_ssh_test_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c"
```

3. Avvia il server di sviluppo locale Cloudflare Pages:

```bash
wrangler pages dev public
```

4. Apri il browser su `http://localhost:8788`, inserisci il token presente in `.dev.vars` e genera le chiavi.

## 2. Configurazione in Produzione su Cloudflare Pages

1. Accedi alla **Cloudflare Dashboard** > **Workers & Pages** > **Create application** > **Pages**.
2. Collega il repository Git oppure carica la cartella del progetto tramite Wrangler:

```bash
wrangler pages deploy public --project-name=cloudflare-ssh-keygen
```

3. Imposta la variabile d'ambiente protetta:
   - Vai su **Settings** > **Environment variables** del tuo progetto Pages.
   - Aggiungi una variabile chiamata `API_TOKEN` (seleziona **Encrypt** per cifrarla).
   - Inserisci un token robusto (es. generato con `openssl rand -hex 32`).
   - Ripeti l'operazione sia per **Production** che per **Preview**.
4. Esegui un nuovo deploy affinché la variabile `API_TOKEN` sia attiva sulle Functions.
