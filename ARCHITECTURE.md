<!-- Version: 20261213.192200 -->
# Architettura Tecnica ed Esempi d'Uso

**Versione:** `20261213.192200`

## Struttura delle Functions

Ogni endpoint risiede in un file JavaScript dedicato all'interno di `functions/api/` ed esporta esplicitamente tutti e cinque gli handler HTTP REST/CRUD previsti da Cloudflare Pages Functions:

- `onRequestGet(context)`
- `onRequestPost(context)`
- `onRequestPut(context)`
- `onRequestPatch(context)`
- `onRequestDelete(context)`

I metodi non implementati per uno specifico endpoint restituiscono HTTP `405 Method Not Allowed` con payload JSON contenente `"message": "metodo non attivo"`.

## Autenticazione

Ogni richiesta verso `/api/*` viene validata confrontando l'header `Authorization` con la variabile d'ambiente `context.env.API_TOKEN`:

```text
Authorization: Bearer <API_TOKEN>
```

Il file `.dev.vars` risiede nella directory principale fuori dalla cartella degli asset statici (`public/`), impedendo qualsiasi download diretto da parte dei client web.

## Dettaglio Endpoint ed Esempi `curl`

### 1. `/api/health` (`functions/api/health.js`)

- **`GET`**: Verifica la validità del token e restituisce lo stato e la versione dell'API.
- **`POST`, `PUT`, `PATCH`, `DELETE`**: Restituiscono `"metodo non attivo"`.

**Esempio `GET`:**
```bash
curl -X GET "http://localhost:8788/api/health" \
  -H "Authorization: Bearer cf_ssh_test_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c"
```

**Risposta (`200 OK`):**
```json
{
  "status": "online",
  "service": "Cloudflare SSH Keygen API",
  "version": "20261213.192200",
  "timestamp": "2026-12-13T18:22:00.000Z"
}
```

---

### 2. `/api/ssh-keygen` (`functions/api/ssh-keygen.js`)

- **`POST`**: Genera una coppia di chiavi Ed25519 tramite `crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])` e serializza sia la chiave pubblica (`ssh-ed25519`) sia la chiave privata nel formato binario `openssh-key-v1` codificato PEM.
- **`GET`, `PUT`, `PATCH`, `DELETE`**: Restituiscono `"metodo non attivo"`.

**Esempio `POST`:**
```bash
curl -X POST "http://localhost:8788/api/ssh-keygen" \
  -H "Authorization: Bearer cf_ssh_test_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c" \
  -H "Content-Type: application/json" \
  -d '{"comment": "admin@prod-server"}'
```

**Risposta (`201 Created`):**
```json
{
  "status": "success",
  "version": "20261213.192200",
  "data": {
    "algorithm": "Ed25519",
    "comment": "admin@prod-server",
    "publicKey": "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... admin@prod-server",
    "privateKey": "-----BEGIN OPENSSH PRIVATE KEY-----\n...\n-----END OPENSSH PRIVATE KEY-----\n",
    "publicFilename": "id_ed25519.pub",
    "privateFilename": "id_ed25519"
  }
}
```

**Esempio metodo non attivo (`GET`):**
```bash
curl -X GET "http://localhost:8788/api/ssh-keygen" \
  -H "Authorization: Bearer cf_ssh_test_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c"
```

**Risposta (`405 Method Not Allowed`):**
```json
{
  "status": "error",
  "message": "metodo non attivo",
  "version": "20261213.192200"
}
```
