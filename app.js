const STORAGE_KEY_DATA = "ebird_dashboard_data_v6";
const STORAGE_KEY_PHOTOS = "ebird_dashboard_photos_v6";

let appState = {
  checklistsCount: 0,
  scopedChecklists: {},
  geoHierarchy: {},
  species: [],
  updatedAt: null
};

let photoSet = new Set();
let currentPhotoFilter = "all";

const regionNames = new Intl.DisplayNames(["es"], { type: "region" });
function getCountryName(code) {
  if (!code) return "";
  try { return regionNames.of(code.toUpperCase()) || code; } catch { return code; }
}

const STATE_NAMES = {
  "AR-A": "Salta", "AR-B": "Buenos Aires", "AR-C": "Ciudad Autónoma de Buenos Aires",
  "AR-D": "San Luis", "AR-E": "Entre Ríos", "AR-F": "La Rioja",
  "AR-G": "Santiago del Estero", "AR-H": "Chaco", "AR-J": "San Juan",
  "AR-K": "Catamarca", "AR-L": "La Pampa", "AR-M": "Mendoza",
  "AR-N": "Misiones", "AR-P": "Formosa", "AR-Q": "Neuquén",
  "AR-R": "Río Negro", "AR-S": "Santa Fe", "AR-T": "Tucumán",
  "AR-U": "Chubut", "AR-V": "Tierra del Fuego", "AR-W": "Corrientes",
  "AR-X": "Córdoba", "AR-Y": "Jujuy", "AR-Z": "Santa Cruz",
  "PT-01": "Aveiro", "PT-02": "Beja", "PT-03": "Braga", "PT-04": "Braganza",
  "PT-05": "Castelo Branco", "PT-06": "Coímbra", "PT-07": "Évora", "PT-08": "Faro",
  "PT-09": "Guarda", "PT-10": "Leiría", "PT-11": "Lisboa", "PT-12": "Portalegre",
  "PT-13": "Oporto", "PT-14": "Santarém", "PT-15": "Setúbal", "PT-16": "Viana do Castelo",
  "PT-17": "Vila Real", "PT-18": "Viseu", "PT-20": "Azores", "PT-30": "Madeira",
  "ES-AN": "Andalucía", "ES-AR": "Aragón", "ES-AS": "Asturias", "ES-CB": "Cantabria",
  "ES-CE": "Ceuta", "ES-CL": "Castilla y León", "ES-CM": "Castilla-La Mancha", "ES-CN": "Canarias",
  "ES-CT": "Cataluña", "ES-EX": "Extremadura", "ES-GA": "Galicia", "ES-IB": "Islas Baleares",
  "ES-MC": "Región de Murcia", "ES-MD": "Comunidad de Madrid", "ES-ML": "Melilla",
  "ES-NC": "Navarra", "ES-PV": "País Vasco", "ES-RI": "La Rioja", "ES-VC": "Comunidad Valenciana",
  "BR-AC": "Acre", "BR-AL": "Alagoas", "BR-AM": "Amazonas", "BR-AP": "Amapá",
  "BR-BA": "Bahía", "BR-CE": "Ceará", "BR-DF": "Distrito Federal", "BR-ES": "Espírito Santo",
  "BR-GO": "Goiás", "BR-MA": "Maranhão", "BR-MG": "Minas Gerais", "BR-MS": "Mato Grosso del Sur",
  "BR-MT": "Mato Grosso", "BR-PA": "Pará", "BR-PB": "Paraíba", "BR-PE": "Pernambuco",
  "BR-PI": "Piauí", "BR-PR": "Paraná", "BR-RJ": "Río de Janeiro", "BR-RN": "Río Grande del Norte",
  "BR-RO": "Rondonia", "BR-RR": "Roraima", "BR-RS": "Río Grande del Sur", "BR-SC": "Santa Catarina",
  "BR-SE": "Sergipe", "BR-SP": "São Paulo", "BR-TO": "Tocantins",
  "CL-AI": "Aysén", "CL-AN": "Antofagasta", "CL-AP": "Arica y Parinacota", "CL-AR": "La Araucanía",
  "CL-AT": "Atacama", "CL-BI": "Biobío", "CL-CO": "Coquimbo", "CL-LI": "O'Higgins",
  "CL-LL": "Los Lagos", "CL-LR": "Los Ríos", "CL-MA": "Magallanes", "CL-ML": "Maule",
  "CL-NB": "Ñuble", "CL-RM": "Región Metropolitana de Santiago", "CL-TA": "Tarapacá", "CL-VS": "Valparaíso",
  "UY-AR": "Artigas", "UY-CA": "Canelones", "UY-CL": "Cerro Largo", "UY-CO": "Colonia",
  "UY-DU": "Durazno", "UY-FD": "Florida", "UY-FS": "Flores", "UY-LA": "Lavalleja",
  "UY-MA": "Maldonado", "UY-MO": "Montevideo", "UY-PA": "Paysandú", "UY-RN": "Río Negro",
  "UY-RO": "Rocha", "UY-RV": "Rivera", "UY-SA": "Salto", "UY-SJ": "San José",
  "UY-SO": "Soriano", "UY-TA": "Tacuarembó", "UY-TT": "Treinta y Tres",
  "PY-ASU": "Asunción", "PY-1": "Concepción", "PY-2": "San Pedro", "PY-3": "Cordillera",
  "PY-4": "Guairá", "PY-5": "Caaguazú", "PY-6": "Caazapá", "PY-7": "Itapúa",
  "PY-8": "Misiones", "PY-9": "Paraguarí", "PY-10": "Alto Paraná", "PY-11": "Central",
  "PY-12": "Ñeembucú", "PY-13": "Amambay", "PY-14": "Canindeyú", "PY-15": "Presidente Hayes",
  "PY-16": "Alto Paraguay", "PY-19": "Boquerón",
  "BO-B": "Beni", "BO-C": "Cochabamba", "BO-H": "Chuquisaca", "BO-L": "La Paz",
  "BO-N": "Pando", "BO-O": "Oruro", "BO-P": "Potosí", "BO-S": "Santa Cruz", "BO-T": "Tarija",
  "PE-AMA": "Amazonas", "PE-ANC": "Áncash", "PE-APU": "Apurímac", "PE-ARE": "Arequipa",
  "PE-AYA": "Ayacucho", "PE-CAJ": "Cajamarca", "PE-CAL": "Callao", "PE-CUS": "Cusco",
  "PE-HUV": "Huancavelica", "PE-HUC": "Huánuco", "PE-ICA": "Ica", "PE-JUN": "Junín",
  "PE-LAL": "La Libertad", "PE-LAM": "Lambayeque", "PE-LIM": "Lima", "PE-LMA": "Lima Metropolitana",
  "PE-LOR": "Loreto", "PE-MDD": "Madre de Dios", "PE-MOQ": "Moquegua", "PE-PAS": "Pasco",
  "PE-PIU": "Piura", "PE-PUN": "Puno", "PE-SAM": "San Martín", "PE-TAC": "Tacna",
  "PE-TUM": "Tumbes", "PE-UCA": "Ucayali",
  "US-AK": "Alaska", "US-AL": "Alabama", "US-AR": "Arkansas", "US-AZ": "Arizona",
  "US-CA": "California", "US-CO": "Colorado", "US-CT": "Connecticut", "US-DC": "Distrito de Columbia",
  "US-DE": "Delaware", "US-FL": "Florida", "US-GA": "Georgia", "US-HI": "Hawái",
  "US-IA": "Iowa", "US-ID": "Idaho", "US-IL": "Illinois", "US-IN": "Indiana",
  "US-KS": "Kansas", "US-KY": "Kentucky", "US-LA": "Luisiana", "US-MA": "Massachusetts",
  "US-MD": "Maryland", "US-ME": "Maine", "US-MI": "Míchigan", "US-MN": "Minnesota",
  "US-MO": "Misuri", "US-MS": "Misisipi", "US-MT": "Montana", "US-NC": "Carolina del Norte",
  "US-ND": "Dakota del Norte", "US-NE": "Nebraska", "US-NH": "Nuevo Hampshire", "US-NJ": "Nueva Jersey",
  "US-NM": "Nuevo México", "US-NV": "Nevada", "US-NY": "Nueva York", "US-OH": "Ohio",
  "US-OK": "Oklahoma", "US-OR": "Oregón", "US-PA": "Pensilvania", "US-RI": "Rhode Island",
  "US-SC": "Carolina del Sur", "US-SD": "Dakota del Sur", "US-TN": "Tennessee", "US-TX": "Texas",
  "US-UT": "Utah", "US-VA": "Virginia", "US-VT": "Vermont", "US-WA": "Washington",
  "US-WI": "Wisconsin", "US-WV": "Virginia Occidental", "US-WY": "Wyoming"
};

function getStateName(stateCode) {
  if (!stateCode) return "";
  const upper = stateCode.toUpperCase().trim();
  if (STATE_NAMES[upper]) return STATE_NAMES[upper];
  return stateCode.includes("-") ? stateCode.split("-").slice(1).join("-") : stateCode;
}

const COUNTY_TRANSLATIONS = {
  "Capital": "Capital",
  "Autonomous City of Buenos Aires": "Ciudad Autónoma de Buenos Aires",
  "Buenos Aires": "Buenos Aires",
  "North": "Norte", "South": "Sur", "East": "Este", "West": "Oeste", "Central": "Central"
};

function getCountyName(countyRaw) {
  if (!countyRaw) return "";
  let clean = countyRaw.trim();
  if (/^[A-Z]{2}-[A-Z0-9]+-/.test(clean)) clean = clean.split("-").slice(2).join("-");
  if (COUNTY_TRANSLATIONS[clean]) return COUNTY_TRANSLATIONS[clean];
  return clean
    .replace(/^Department of\s+/i, "Departamento ")
    .replace(/\s+Department$/i, "")
    .replace(/\s+County$/i, "")
    .replace(/\s+District$/i, "");
}

function detectDelimiter(firstLine) {
  return (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
}

function parseCSV(text) {
  const delimiter = detectDelimiter(text.split(/\r?\n/)[0] || "");
  const rows = [];
  let row = [], field = "", inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === delimiter) { row.push(field); field = ""; }
      else if (ch === "\r" && next === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; }
      else if (ch === "\n" || ch === "\r") { row.push(field); rows.push(row); row = []; field = ""; }
      else field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim());
  return rows.slice(1).filter(r => r.length > 1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = (r[idx] || "").trim(); });
    return obj;
  });
}

function getActiveGeoScope() {
  const country = document.getElementById("filterCountry").value;
  const state = document.getElementById("filterState").value;
  const county = document.getElementById("filterCounty").value;
  if (country === "all") return "ALL";
  if (state === "all") return country;
  if (county === "all") return state;
  return `${state}|${county}`;
}

// Inyectar las 5 ilustraciones SVG temáticas en las tarjetas
function applyCardIllustrations() {
  const ns = "http://w3.org" + "/2000/svg";
  const svgs = {
    ".card-lists": `<svg xmlns="${ns}" viewBox="0 0 320 140"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="320" height="140" fill="url(#g1)"/><circle cx="255" cy="38" r="22" fill="#34d399" fill-opacity="0.28"/><path d="M0 108 Q75 68 155 96 T320 82 L320 140 L0 140 Z" fill="#10b981" fill-opacity="0.3"/><path d="M0 120 Q110 88 210 112 T320 98 L320 140 L0 140 Z" fill="#047857" fill-opacity="0.55"/><path d="M195 45 q6 -6 12 0 q6 -6 12 0 M225 32 q4 -4 8 0 q4 -4 8 0" stroke="#a7f3d0" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.75"/></svg>`,
    ".card-species": `<svg xmlns="${ns}" viewBox="0 0 320 140"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="320" height="140" fill="url(#g2)"/><circle cx="270" cy="115" r="55" fill="#3b82f6" fill-opacity="0.24"/><path d="M175 48 q10 -12 20 0 q10 -12 20 0 M215 30 q8 -10 16 0 q8 -10 16 0 M250 56 q9 -11 18 0 q9 -11 18 0 M145 72 q6 -7 12 0 q6 -7 12 0" stroke="#93c5fd" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/></svg>`,
    ".card-photos": `<svg xmlns="${ns}" viewBox="0 0 320 140"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#047857"/><stop offset="100%" stop-color="#064e3b"/></linearGradient></defs><rect width="320" height="140" fill="url(#g3)"/><circle cx="245" cy="70" r="44" stroke="#6ee7b7" stroke-width="2" stroke-dasharray="6 6" fill="none" opacity="0.55"/><circle cx="245" cy="70" r="28" stroke="#a7f3d0" stroke-width="2.5" fill="#10b981" fill-opacity="0.24"/><path d="M180 106 Q235 94 310 104" stroke="#34d399" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.65"/><path d="M236 88 c0 -12 8 -20 16 -20 c5 0 9 3 11 7 l7 2 l-6 4 c-1 8 -6 15 -14 16 l-6 7 l-4 -7 Z" fill="#d1fae5" opacity="0.85"/></svg>`,
    ".card-nophotos": `<svg xmlns="${ns}" viewBox="0 0 320 140"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="320" height="140" fill="url(#g4)"/><circle cx="248" cy="68" r="36" stroke="#fbbf24" stroke-width="2" fill="none" opacity="0.55"/><path d="M248 24 v12 M248 100 v12 M204 68 h12 M280 68 h12" stroke="#fcd34d" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/><path d="M238 82 c0 -10 7 -17 14 -17 c4 0 8 2 10 6 l6 2 l-5 3 c-1 7 -5 13 -12 14 Z" fill="#fde68a" opacity="0.75"/></svg>`,
    ".card-coverage": `<svg xmlns="${ns}" viewBox="0 0 320 140"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#115e59"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="320" height="140" fill="url(#g5)"/><path d="M0 95 Q80 82 160 95 T320 90 L320 140 L0 140 Z" fill="#14b8a6" fill-opacity="0.3"/><path d="M245 125 Q242 85 235 55 M255 125 Q258 80 266 48 M265 125 Q270 92 278 68" stroke="#5eead4" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.65"/><ellipse cx="235" cy="55" rx="3" ry="8" fill="#99f6e4" opacity="0.75"/><ellipse cx="266" cy="48" rx="3" ry="8" fill="#99f6e4" opacity="0.75"/></svg>`
  };

  for (const [selector, svg] of Object.entries(svgs)) {
    const el = document.querySelector(selector);
    if (el) {
      el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
  }
}
applyCardIllustrations();

function loadFromStorage() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY_DATA);
    const savedPhotos = localStorage.getItem(STORAGE_KEY_PHOTOS);
    if (savedData) appState = JSON.parse(savedData);
    if (savedPhotos) photoSet = new Set(JSON.parse(savedPhotos));
  } catch (e) { console.error(e); }
  populateCountryFilter();
  populateStateFilter();
  populateCountyFilter();
  render();
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(appState));
  localStorage.setItem(STORAGE_KEY_PHOTOS, JSON.stringify([...photoSet]));
}

function hasPhotoInScope(sci, scopeKey) {
  if (scopeKey === "ALL") {
    if (photoSet.has(`ALL::${sci}`)) return true;
    for (const key of photoSet) { if (key.endsWith(`::${sci}`)) return true; }
    return false;
  }
  return photoSet.has(`${scopeKey}::${sci}`);
}

function getMlIdsInScope(speciesObj, scopeKey) {
  if (scopeKey === "ALL") return speciesObj.mlIds || [];
  return (speciesObj.scopedMlIds && speciesObj.scopedMlIds[scopeKey]) || [];
}

document.getElementById("csvInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const data = parseCSV(reader.result);
    const checklists = new Set(), checklistsByScope = {}, geoMap = {}, speciesMap = new Map();

    const addChecklistScope = (scope, id) => {
      if (!scope || !id) return;
      if (!checklistsByScope[scope]) checklistsByScope[scope] = new Set();
      checklistsByScope[scope].add(id);
    };

    for (const row of data) {
      const subId = row["Submission ID"] || row["ID de envío"] || "";
      const stateProv = (row["State/Province"] || row["Estado/Provincia"] || "").trim();
      const county = (row["County"] || row["Condado"] || row["Departamento"] || "").trim();
      const country = stateProv ? stateProv.split("-")[0].trim() : "";

      if (country) {
        if (!geoMap[country]) geoMap[country] = {};
        if (stateProv) {
          if (!geoMap[country][stateProv]) geoMap[country][stateProv] = new Set();
          if (county) geoMap[country][stateProv].add(county);
        }
      }

      if (subId) {
        checklists.add(subId);
        if (country) addChecklistScope(country, subId);
        if (stateProv) addChecklistScope(stateProv, subId);
        if (stateProv && county) addChecklistScope(`${stateProv}|${county}`, subId);
      }

      const cat = (row["Category"] || row["Categoría"] || "species").toLowerCase();
      if (cat !== "species" && cat !== "especie") continue;

      const sci = row["Scientific Name"] || row["Nombre científico"] || "";
      if (!sci) continue;

      const common = row["Common Name"] || row["Nombre común"] || sci;
      const mlKey = Object.keys(row).find(k => /ml\s*catalog|cat[aá]logo.*ml/i.test(k));
      const rawML = mlKey ? (row[mlKey] || "") : "";
      const mlTokens = rawML.split(/[\s,;]+/).map(id => id.replace(/^ML/i, "").trim()).filter(id => /^\d+$/.test(id));

      const rowScopes = [];
      if (country) rowScopes.push(country);
      if (stateProv) rowScopes.push(stateProv);
      if (stateProv && county) rowScopes.push(`${stateProv}|${county}`);

      if (mlTokens.length > 0) {
        photoSet.add(`ALL::${sci}`);
        for (const sc of rowScopes) photoSet.add(`${sc}::${sci}`);
      }

      if (!speciesMap.has(sci)) {
        const scopedCounts = {}, scopedMlIds = {};
        for (const sc of rowScopes) {
          scopedCounts[sc] = 1;
          if (mlTokens.length) scopedMlIds[sc] = [...new Set(mlTokens)];
        }
        speciesMap.set(sci, {
          sci, common, count: 1,
          countries: country ? [country] : [],
          scopes: [...rowScopes],
          scopedCounts,
          mlIds: [...new Set(mlTokens)],
          scopedMlIds
        });
      } else {
        const entry = speciesMap.get(sci);
        entry.count += 1;
        if (country && !entry.countries.includes(country)) entry.countries.push(country);
        for (const sc of rowScopes) {
          if (!entry.scopes.includes(sc)) entry.scopes.push(sc);
          entry.scopedCounts[sc] = (entry.scopedCounts[sc] || 0) + 1;
          if (mlTokens.length) {
            if (!entry.scopedMlIds[sc]) entry.scopedMlIds[sc] = [];
            for (const id of mlTokens) if (!entry.scopedMlIds[sc].includes(id)) entry.scopedMlIds[sc].push(id);
          }
        }
        for (const id of mlTokens) if (!entry.mlIds.includes(id)) entry.mlIds.push(id);
      }
    }

    if (speciesMap.size === 0) {
      alert("No se encontraron especies en el archivo. Verificá que sea el archivo MyEBirdData.csv exportado de eBird.");
      return;
    }

    const scopedChecklistsCount = {};
    for (const [sc, set] of Object.entries(checklistsByScope)) scopedChecklistsCount[sc] = set.size;

    const geoHierarchy = {};
    for (const [c, statesObj] of Object.entries(geoMap)) {
      geoHierarchy[c] = {};
      for (const [st, countiesSet] of Object.entries(statesObj)) geoHierarchy[c][st] = [...countiesSet];
    }

    appState = {
      checklistsCount: checklists.size,
      scopedChecklists: scopedChecklistsCount,
      geoHierarchy,
      species: [...speciesMap.values()].sort((a, b) => a.common.localeCompare(b.common, "es")),
      updatedAt: new Date().toLocaleString("es-AR")
    };

    saveToStorage();
    populateCountryFilter();
    populateStateFilter();
    populateCountyFilter();
    render();
    e.target.value = "";
  };
  reader.readAsText(file, "UTF-8");
});

function populateCountryFilter() {
  const select = document.getElementById("filterCountry");
  const current = select.value;
  const countries = Object.keys(appState.geoHierarchy || {}).sort((a, b) => getCountryName(a).localeCompare(getCountryName(b), "es"));
  select.innerHTML = `<option value="all">Todos los países (${countries.length})</option>` +
    countries.map(c => `<option value="${c}">${getCountryName(c)}</option>`).join("");
  select.value = countries.includes(current) ? current : "all";
}

function populateStateFilter() {
  const country = document.getElementById("filterCountry").value;
  const select = document.getElementById("filterState");
  const current = select.value;
  if (country === "all" || !appState.geoHierarchy?.[country]) {
    select.innerHTML = `<option value="all">Todas las provincias</option>`;
    select.value = "all"; select.disabled = true; return;
  }
  const states = Object.keys(appState.geoHierarchy[country]).sort((a, b) => getStateName(a).localeCompare(getStateName(b), "es"));
  select.disabled = states.length === 0;
  select.innerHTML = `<option value="all">Todas las provincias (${states.length})</option>` +
    states.map(st => `<option value="${st}">${getStateName(st)}</option>`).join("");
  select.value = states.includes(current) ? current : "all";
}

function populateCountyFilter() {
  const country = document.getElementById("filterCountry").value;
  const state = document.getElementById("filterState").value;
  const select = document.getElementById("filterCounty");
  const current = select.value;
  const rawCounties = (country !== "all" && state !== "all" && appState.geoHierarchy?.[country]?.[state]) || [];
  if (rawCounties.length === 0) {
    select.innerHTML = `<option value="all">Todos los deptos.</option>`;
    select.value = "all"; select.disabled = true; return;
  }
  const sortedCounties = [...rawCounties].sort((a, b) => getCountyName(a).localeCompare(getCountyName(b), "es"));
  select.disabled = false;
  select.innerHTML = `<option value="all">Todos los deptos. (${sortedCounties.length})</option>` +
    sortedCounties.map(ct => `<option value="${ct}">${getCountyName(ct)}</option>`).join("");
  select.value = rawCounties.includes(current) ? current : "all";
}

function togglePhoto(sci) {
  const scopeKey = getActiveGeoScope();
  if (scopeKey === "ALL") {
    if (hasPhotoInScope(sci, "ALL")) {
      for (const key of [...photoSet]) if (key.endsWith(`::${sci}`)) photoSet.delete(key);
    } else {
      photoSet.add(`ALL::${sci}`);
    }
  } else {
    const key = `${scopeKey}::${sci}`;
    if (photoSet.has(key)) photoSet.delete(key);
    else { photoSet.add(key); photoSet.add(`ALL::${sci}`); }
  }
  saveToStorage();
  render();
}

function render() {
  const query = document.getElementById("searchInput").value.toLowerCase().trim();
  const scopeKey = getActiveGeoScope();

  const speciesInScope = (scopeKey === "ALL"
    ? appState.species
    : appState.species.filter(s => (s.scopes || []).includes(scopeKey))
  ).map((s, idx) => ({ ...s, rank: idx + 1 }));

  const checklistsToShow = scopeKey === "ALL" ? appState.checklistsCount : ((appState.scopedChecklists?.[scopeKey]) || 0);
  const totalSpecies = speciesInScope.length;
  const withPhotoTotal = speciesInScope.filter(s => hasPhotoInScope(s.sci, scopeKey)).length;
  const withoutPhotoTotal = totalSpecies - withPhotoTotal;
  const pct = totalSpecies ? ((withPhotoTotal / totalSpecies) * 100).toFixed(1) : 0;

  document.getElementById("statChecklists").textContent = checklistsToShow.toLocaleString("es-AR");
  document.getElementById("statSpecies").textContent = totalSpecies.toLocaleString("es-AR");
  document.getElementById("statPhotos").textContent = withPhotoTotal.toLocaleString("es-AR");
  document.getElementById("statWithoutPhotos").textContent = withoutPhotoTotal.toLocaleString("es-AR");
  document.getElementById("statPct").textContent = `${pct}%`;
  document.getElementById("progressBar").style.width = `${pct}%`;

  document.getElementById("lastUpdate").innerHTML = appState.updatedAt
    ? `<span class="dot"></span> Actualizado el ${appState.updatedAt}`
    : "Sin datos cargados todavía.";

  const tbody = document.getElementById("speciesTable");
  if (!appState.species.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">Subí tu archivo <strong>MyEBirdData.csv</strong> para comenzar.</td></tr>`;
    return;
  }

  const filtered = speciesInScope.filter(s => {
    const matchesText = s.common.toLowerCase().includes(query) || s.sci.toLowerCase().includes(query);
    const hasPhoto = hasPhotoInScope(s.sci, scopeKey);
    const matchesPhoto = currentPhotoFilter === "all" || (currentPhotoFilter === "with" && hasPhoto) || (currentPhotoFilter === "without" && !hasPhoto);
    return matchesText && matchesPhoto;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">No hay especies que coincidan con los filtros seleccionados.</td></tr>`;
    return;
  }

  const mlBaseUrl = "https://macaulaylibrary.org" + "/asset/";
  tbody.innerHTML = filtered.map(s => {
    const hasPhoto = hasPhotoInScope(s.sci, scopeKey);
    const mlIds = getMlIdsInScope(s, scopeKey);
    const mlHtml = mlIds.length
      ? `<div class="ml-links">${mlIds.slice(0, 4).map(id => `<a href="${mlBaseUrl}${id}" target="_blank" rel="noopener">ML #${id}</a>`).join("")}${mlIds.length > 4 ? `<span>+${mlIds.length - 4}</span>` : ""}</div>`
      : "";
    const obsCount = scopeKey === "ALL" ? s.count : ((s.scopedCounts?.[scopeKey]) || s.count);

    return `
      <tr>
        <td class="row-num">${s.rank}</td>
        <td><div class="common-name">${s.common}</div></td>
        <td class="sci">${s.sci}</td>
        <td><span class="obs-badge">${obsCount}</span></td>
        <td>
          <button type="button" class="photo-toggle ${hasPhoto ? "has-photo" : ""}" onclick="togglePhoto('${s.sci.replace(/'/g, "\\'")}')">
            ${hasPhoto ? "📷 Con foto" : "⬜ Sin foto"}
          </button>
          ${mlHtml}
        </td>
      </tr>`;
  }).join("");
}

document.getElementById("searchInput").addEventListener("input", render);
document.getElementById("filterCountry").addEventListener("change", () => {
  document.getElementById("filterState").value = "all";
  document.getElementById("filterCounty").value = "all";
  populateStateFilter();
  populateCountyFilter();
  render();
});
document.getElementById("filterState").addEventListener("change", () => {
  document.getElementById("filterCounty").value = "all";
  populateCountyFilter();
  render();
});
document.getElementById("filterCounty").addEventListener("change", render);

document.querySelectorAll("#photoTabs .seg-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#photoTabs .seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentPhotoFilter = btn.dataset.val;
    render();
  });
});

document.getElementById("exportPhotosBtn").addEventListener("click", () => {
  const scopeKey = getActiveGeoScope();
  const baseList = (scopeKey === "ALL" ? appState.species : appState.species.filter(s => (s.scopes || []).includes(scopeKey)))
    .map((s, idx) => ({ ...s, rank: idx + 1 }));
  const speciesWithPhotos = baseList.filter(s => hasPhotoInScope(s.sci, scopeKey));

  if (speciesWithPhotos.length === 0) {
    alert("Todavía no hay especies marcadas con foto para descargar en esta selección.");
    return;
  }

  const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const headers = ["#", "Nombre Común", "Nombre Científico", "Observaciones", "Región", "Códigos Macaulay Library"];

  const country = document.getElementById("filterCountry").value;
  const state = document.getElementById("filterState").value;
  const county = document.getElementById("filterCounty").value;

  const getRegionLabel = (s) => {
    if (country === "all") return (s.countries || []).map(getCountryName).join(", ");
    if (state === "all") return getCountryName(country);
    if (county === "all") return `${getCountryName(country)} - ${getStateName(state)}`;
    return `${getCountryName(country)} - ${getStateName(state)} - ${getCountyName(county)}`;
  };

  const lines = [
    headers.map(escapeCell).join(";"),
    ...speciesWithPhotos.map(s => [
      s.rank, s.common, s.sci,
      scopeKey === "ALL" ? s.count : ((s.scopedCounts?.[scopeKey]) || s.count),
      getRegionLabel(s),
      getMlIdsInScope(s, scopeKey).join(", ")
    ].map(escapeCell).join(";"))
  ];

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const suffix = scopeKey === "ALL" ? "" : `-${scopeKey.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  a.download = `ebird-especies-con-foto${suffix}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

const confirmModal = document.getElementById("confirmModal");
document.getElementById("clearBtn").addEventListener("click", () => {
  if (!appState.species.length && photoSet.size === 0) {
    alert("No hay datos cargados para borrar.");
    return;
  }
  confirmModal.classList.add("open");
});
document.getElementById("cancelClearBtn").addEventListener("click", () => confirmModal.classList.remove("open"));
confirmModal.addEventListener("click", (e) => { if (e.target === confirmModal) confirmModal.classList.remove("open"); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") confirmModal.classList.remove("open"); });

document.getElementById("confirmClearBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY_DATA);
  localStorage.removeItem(STORAGE_KEY_PHOTOS);
  appState = { checklistsCount: 0, scopedChecklists: {}, geoHierarchy: {}, species: [], updatedAt: null };
  photoSet.clear();
  populateCountryFilter();
  populateStateFilter();
  populateCountyFilter();
  render();
  confirmModal.classList.remove("open");
});

const backToTopBtn = document.getElementById("backToTopBtn");
window.addEventListener("scroll", () => {
  backToTopBtn.classList.toggle("visible", window.scrollY > 350);
}, { passive: true });
backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

loadFromStorage();

