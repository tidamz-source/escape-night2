// Téléchargement d'un zip d'export : lancé tout de suite, et un bouton reste affiché au cas où le navigateur
// l'aurait bloqué (Chrome bloque en silence les téléchargements « multiples » d'un site si on l'a refusé une fois).
function offrirZip(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  let bar = document.getElementById('dlBar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'dlBar'; bar.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;background:#1d1a28;border:1px solid #ffd45c;border-radius:10px;padding:10px 14px;display:flex;gap:12px;align-items:center;font:13px system-ui,sans-serif;color:#ebe7f5;box-shadow:0 8px 30px rgba(0,0,0,.5)'; document.body.appendChild(bar); }
  bar.innerHTML = `<span>Le téléchargement n'a pas démarré ?</span><a style="background:#ffd45c;color:#1a1408;padding:6px 12px;border-radius:7px;font-weight:600;text-decoration:none">Télécharger ${name}</a><button style="background:none;border:0;color:#9a94aa;font-size:16px;cursor:pointer" title="Fermer">✕</button>`;
  const l = bar.querySelector('a'); l.href = url; l.download = name; bar.querySelector('button').onclick = () => bar.remove();
  clearTimeout(bar._t); bar._t = setTimeout(() => bar.remove(), 60000);
}
