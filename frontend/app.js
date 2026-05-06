/** VPIC permite CORS desde el navegador (incluido github.io). No hace falta backend para Pages. */
const VPIC_MOTORCYCLE_URL =
  "https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/motorcycle?format=json";

const LOGOTYPES_URL =
  "https://cdn.jsdelivr.net/gh/avto-dev/vehicle-logotypes@2.x/src/vehicle-logotypes.json";

const loadButton = document.getElementById("load-btn");
const clearButton = document.getElementById("clear-btn");
const statusText = document.getElementById("status");
const counterText = document.getElementById("counter");
const postsContainer = document.getElementById("posts");
const searchInput = document.getElementById("search-input");
let allBrands = [];

/** @type {Record<string, string> | null} */
let logoMapCache = null;

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugVariants(makeName) {
  const trimmed = makeName.trim();
  const withoutCorp = trimmed.replace(
    /\s+(LLC|INC\.?|CORP\.?|LTD\.?|CO\.|MFG\.?)\.?$/i,
    ""
  );
  const firstWord = withoutCorp.split(/[\s,/]+/)[0] || trimmed;
  return [...new Set([slugify(withoutCorp), slugify(firstWord)])];
}

function buildLogoMapFromDataset(data) {
  const map = {};
  for (const [slug, entry] of Object.entries(data)) {
    const uri = entry?.logotype?.uri;
    if (typeof uri !== "string" || uri.length === 0) {
      continue;
    }
    map[slug] = uri;
    const entryName = entry?.name;
    if (typeof entryName === "string" && entryName.trim()) {
      const nameKey = slugify(entryName);
      if (nameKey && map[nameKey] === undefined) {
        map[nameKey] = uri;
      }
    }
  }
  return map;
}

function findLogoUri(makeName, logoMap) {
  for (const slug of slugVariants(makeName)) {
    if (slug && logoMap[slug]) {
      return logoMap[slug];
    }
  }
  return null;
}

/**
 * Consulta el JSON de logos desde el navegador (fetch al CDN).
 * Las URLs devueltas se usan en <img src>; el navegador descarga cada PNG directo desde imgix.
 */
async function loadLogoMap() {
  if (logoMapCache) {
    return logoMapCache;
  }

  const response = await fetch(LOGOTYPES_URL);
  if (!response.ok) {
    throw new Error("No se pudieron cargar los logotipos");
  }

  const data = await response.json();
  logoMapCache = buildLogoMapFromDataset(data);
  return logoMapCache;
}

async function fetchMarcasMotosDesdeVpic() {
  const response = await fetch(VPIC_MOTORCYCLE_URL);
  if (!response.ok) {
    throw new Error("No se pudo obtener las marcas desde VPIC");
  }

  const data = await response.json();
  return (data.Results || []).map((item) => ({
    id: item.MakeId,
    nombre: item.MakeName
  }));
}

function createLogoPlaceholder(nombre) {
  const div = document.createElement("div");
  div.className = "card-logo-placeholder";
  div.textContent = (nombre.trim()[0] || "?").toUpperCase();
  div.setAttribute("aria-hidden", "true");
  return div;
}

function createBrandCard(brand) {
  const article = document.createElement("article");
  article.className = "card";

  const logoWrap = document.createElement("div");
  logoWrap.className = "card-logo-wrap";

  if (brand.imagenUrl) {
    const img = document.createElement("img");
    img.className = "card-logo";
    img.src = brand.imagenUrl;
    img.alt = `Logo ${brand.nombre}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => {
      logoWrap.replaceChildren(createLogoPlaceholder(brand.nombre));
    });
    logoWrap.appendChild(img);
  } else {
    logoWrap.appendChild(createLogoPlaceholder(brand.nombre));
  }

  const title = document.createElement("h3");
  title.textContent = brand.nombre;

  const meta = document.createElement("p");
  meta.textContent = `ID de marca: ${brand.id}`;

  const hint = document.createElement("p");
  hint.className = "card-hint";
  hint.textContent = brand.imagenUrl
    ? "Imagen cargada desde el navegador (CDN)."
    : "Sin logo en el catalogo publico.";

  article.append(logoWrap, title, meta, hint);
  return article;
}

async function loadPosts() {
  statusText.textContent = "Cargando marcas y catalogo de logos...";
  counterText.textContent = "Consultando desde tu navegador...";
  postsContainer.innerHTML = "";
  loadButton.disabled = true;

  try {
    const [marcasBase, logoMap] = await Promise.all([
      fetchMarcasMotosDesdeVpic(),
      loadLogoMap().catch(() => ({}))
    ]);

    allBrands = marcasBase.map((m) => ({
      ...m,
      imagenUrl: findLogoUri(m.nombre, logoMap)
    }));

    const conLogo = allBrands.filter((b) => b.imagenUrl).length;

    renderBrands(allBrands);
    searchInput.disabled = false;
    clearButton.disabled = false;
    searchInput.value = "";
    statusText.textContent = `Se cargaron ${allBrands.length} marcas de motos`;
    counterText.textContent = `Logos resueltos en el navegador: ${conLogo} marcas con imagen`;
  } catch (error) {
    statusText.textContent =
      "Error al cargar datos. Comprueba tu conexion o si VPIC / el CDN de logos estan disponibles.";
    counterText.textContent = "No se pudo obtener informacion";
  } finally {
    loadButton.disabled = false;
  }
}

function renderBrands(brands) {
  postsContainer.innerHTML = "";
  brands.forEach((brand) => {
    postsContainer.appendChild(createBrandCard(brand));
  });
  counterText.textContent = `Mostrando ${brands.length} resultados`;
}

function filterBrands() {
  const text = searchInput.value.trim().toLowerCase();

  if (!text) {
    renderBrands(allBrands);
    statusText.textContent = `Mostrando ${allBrands.length} marcas`;
    return;
  }

  const filtered = allBrands.filter((brand) => brand.nombre.toLowerCase().includes(text));
  renderBrands(filtered);
  statusText.textContent = `Encontradas ${filtered.length} marcas para "${searchInput.value}"`;
}

function clearSearch() {
  searchInput.value = "";
  searchInput.focus();
  renderBrands(allBrands);
  statusText.textContent = `Mostrando ${allBrands.length} marcas`;
}

loadButton.addEventListener("click", loadPosts);
searchInput.addEventListener("input", filterBrands);
clearButton.addEventListener("click", clearSearch);
