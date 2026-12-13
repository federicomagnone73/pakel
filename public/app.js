// Version: 20261213.192200

const FRONTEND_VERSION = "20261213.192200";

const apiTokenInput = document.getElementById("apiToken");
const toggleTokenBtn = document.getElementById("toggleTokenBtn");
const checkHealthBtn = document.getElementById("checkHealthBtn");
const keyCommentInput = document.getElementById("keyComment");
const generateBtn = document.getElementById("generateBtn");
const statusBanner = document.getElementById("statusBanner");

const resultsSection = document.getElementById("resultsSection");
const publicKeyOutput = document.getElementById("publicKeyOutput");
const privateKeyOutput = document.getElementById("privateKeyOutput");
const sshInstallCmd = document.getElementById("sshInstallCmd");

const copyPubBtn = document.getElementById("copyPubBtn");
const downloadPubBtn = document.getElementById("downloadPubBtn");
const copyPrivBtn = document.getElementById("copyPrivBtn");
const downloadPrivBtn = document.getElementById("downloadPrivBtn");

let currentPublicFilename = "id_ed25519.pub";
let currentPrivateFilename = "id_ed25519";

function showStatus(message, type = "success") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

toggleTokenBtn.addEventListener("click", () => {
  const isPassword = apiTokenInput.type === "password";
  apiTokenInput.type = isPassword ? "text" : "password";
  toggleTokenBtn.textContent = isPassword ? "Nascondi" : "Mostra";
});

checkHealthBtn.addEventListener("click", async () => {
  const token = apiTokenInput.value.trim();
  if (!token) {
    showStatus("Inserisci prima l'API Bearer Token.", "error");
    return;
  }

  checkHealthBtn.disabled = true;
  try {
    const res = await fetch("/api/health", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();

    if (!res.ok) {
      showStatus(`Errore (${res.status}): ${data.message}`, "error");
      return;
    }

    showStatus(
      `Connessione API attiva (${data.service}) - Versione API: ${data.version} | GUI: ${FRONTEND_VERSION}`,
      "success"
    );
  } catch (err) {
    showStatus(`Errore di rete durante la verifica API: ${err.message}`, "error");
  } finally {
    checkHealthBtn.disabled = false;
  }
});

generateBtn.addEventListener("click", async () => {
  const token = apiTokenInput.value.trim();
  const comment = keyCommentInput.value.trim();

  if (!token) {
    showStatus("Inserisci l'API Bearer Token per autenticarti.", "error");
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "Generazione in corso...";

  try {
    const response = await fetch("/api/ssh-keygen", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ comment }),
    });

    const payload = await response.json();

    if (!response.ok) {
      showStatus(`Errore (${response.status}): ${payload.message}`, "error");
      return;
    }

    const {
      publicKey,
      privateKey,
      publicFilename,
      privateFilename,
    } = payload.data;

    currentPublicFilename = publicFilename || "id_ed25519.pub";
    currentPrivateFilename = privateFilename || "id_ed25519";

    publicKeyOutput.value = publicKey;
    privateKeyOutput.value = privateKey;

    sshInstallCmd.textContent =
      `# 1. Sul tuo computer locale (imposta permessi corretti sulla chiave privata):\n` +
      `mkdir -p ~/.ssh && mv ~/Downloads/${currentPrivateFilename} ~/.ssh/\n` +
      `chmod 700 ~/.ssh && chmod 600 ~/.ssh/${currentPrivateFilename}\n\n` +
      `# 2. Sul server remoto (aggiungi la chiave pubblica alle chiavi autorizzate):\n` +
      `mkdir -p ~/.ssh && chmod 700 ~/.ssh\n` +
      `echo "${publicKey}" >> ~/.ssh/authorized_keys\n` +
      `chmod 600 ~/.ssh/authorized_keys\n\n` +
      `# 3. Accesso SSH senza password:\n` +
      `ssh -i ~/.ssh/${currentPrivateFilename} utente@indirizzo-server`;

    resultsSection.classList.remove("hidden");
    showStatus(
      `Coppia di chiavi Ed25519 generata con successo (Versione ${payload.version}).`,
      "success"
    );
  } catch (err) {
    showStatus(`Errore durante la chiamata API: ${err.message}`, "error");
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "Genera Coppia di Chiavi SSH";
  }
});

copyPubBtn.addEventListener("click", async () => {
  if (!publicKeyOutput.value) return;
  await navigator.clipboard.writeText(publicKeyOutput.value);
  showStatus("Chiave pubblica copiata negli appunti.", "success");
});

copyPrivBtn.addEventListener("click", async () => {
  if (!privateKeyOutput.value) return;
  await navigator.clipboard.writeText(privateKeyOutput.value);
  showStatus("Chiave privata copiata negli appunti.", "success");
});

downloadPubBtn.addEventListener("click", () => {
  if (!publicKeyOutput.value) return;
  downloadTextFile(currentPublicFilename, publicKeyOutput.value + "\n");
});

downloadPrivBtn.addEventListener("click", () => {
  if (!privateKeyOutput.value) return;
  downloadTextFile(currentPrivateFilename, privateKeyOutput.value);
});
