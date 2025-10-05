function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function organizar() {
  let texto = document.getElementById("input").value;
  const colorSho = document.getElementById("colorSho").value;
  if (!texto.trim()) return alert("⚠️ No hay texto para organizar.");

  texto = texto.replace(/%.*\n?/g, "")
               .replace(/ \^.*\n?/g, "")
               .replace(/Error input.*\n?/gi, "")
               .replace(/Invalid input.*\n?/gi, "")
               .replace(/Incomplete command.*\n?/gi, "");

  let bloques = texto.split(/\n(?=[^\n]*#sho)/);
  const LONG_SEP = '<span class="separador">------------------------------------------------------------</span>';

  let resultadoHTML = bloques.map(b => {
    let bloque = b.trim();
    if (!bloque) return "";

    if (/logging file\s*\|\s*include/i.test(bloque)) {
      let lineas = bloque.split('\n').map(l => l.trim()).filter(Boolean);
      if (lineas.length > 6) lineas = lineas.slice(-6);
      lineas[0] = '<span style="color:#0066cc; font-weight:bold;">' + escapeHtml(lineas[0]) + '</span>';
      bloque = lineas.join('\n');
    }

    let partes = bloque.split('\n');
    for (let i = 0; i < partes.length; i++) {
      const raw = partes[i];
      const low = raw.toLowerCase();

      if (low.includes('optical rx power')) {
        partes[i] = '<span style="color:#cc0000; font-weight:bold;">' + escapeHtml(raw) + '</span>';
      } else {
        let line = escapeHtml(raw);
        line = line.replace(/([^\n]*#sho[^\n]*)/gi, '<span style="color:' + colorSho + '; font-weight:bold;">$1</span>');
        line = line.replace(/(-?\d+(?:\.\d+)?\s*dBm)/gi, m => {
          const num = parseFloat(m);
          return (!isNaN(num) && num < -20)
            ? '<span style="color:#cc0000; font-weight:bold;">' + m + '</span>'
            : '<span style="color:orange; font-weight:bold;">' + m + '</span>';
        });
        line = line.replace(/\bdown\b/gi, '<span style="color:#cc0000; font-weight:bold;">down</span>');
        line = line.replace(/\bup\b/gi, '<span style="color:#009900; font-weight:bold;">up</span>');
        partes[i] = line;
      }
    }

    bloque = partes.join('\n');
    return '<pre contenteditable="true">' + bloque + '</pre>' + LONG_SEP;
  }).filter(Boolean).join('\n');

  document.getElementById("output").innerHTML = resultadoHTML;
}

function limpiar() {
  document.getElementById("input").value = "";
  document.getElementById("output").innerHTML = "";
  alert("✅ Todo limpio");
}

function copiarTodo() {
  const c = document.getElementById("output");
  if (!c.innerHTML.trim()) return alert("⚠️ No hay nada que copiar.");

  const t = document.createElement('div');
  t.innerHTML = '<div style="font-family:monospace;white-space:pre-wrap;">' + c.innerHTML + '</div>';
  t.style.position = 'fixed';
  t.style.left = '-9999px';
  document.body.appendChild(t);

  const r = document.createRange();
  r.selectNodeContents(t);
  const s = window.getSelection();
  s.removeAllRanges();
  s.addRange(r);

  try {
    document.execCommand('copy');
    alert('📋 Copiado con color (fondo blanco, editable)');
  } catch (e) {
    alert('⚠️ Error al copiar');
  }

  s.removeAllRanges();
  document.body.removeChild(t);
}
