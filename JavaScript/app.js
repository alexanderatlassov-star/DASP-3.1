[
  { "nombre": "AK-47", "precio": 2700 },
  { "nombre": "M4A4", "precio": 3100 },
  { "nombre": "AWP",  "precio": 4750 }
]
// ===================== ARRAY INICIAL (se cargará desde localStorage si existe) =====================
let armas = JSON.parse(localStorage.getItem("armas")) || [
  { nombre: "Desert Eagle", precio: 700 },
  { nombre: "AK-47", precio: 2700 },
  { nombre: "Glock-18", precio: 200 }
];

// ===================== ELEMENTOS DEL DOM =====================
const listaArmas = document.getElementById("listaArmas");
const formArmas = document.getElementById("formArmas");
const armaNombre = document.getElementById("armaNombre");
const armaPrecio = document.getElementById("armaPrecio");
const filtroArmas = document.getElementById("filtroArmas");

const cargarDatosBtn = document.getElementById("cargarDatos");
const datosExternos = document.getElementById("datosExternos");
const estadoCarga = document.getElementById("estadoCarga");

// ===================== FUNCIÓN PARA MOSTRAR ARMAS =====================
function renderArmas(filtro = "") {
  listaArmas.innerHTML = "";

  armas
    .filter(a => a.nombre.toLowerCase().includes(filtro.toLowerCase()))
    .forEach((arma, index) => {
      const div = document.createElement("div");
      div.className = "arma-card animate";

      div.innerHTML = `
        <strong>${arma.nombre}</strong> — ${arma.precio}$ 
        <button class="eliminar" data-index="${index}">X</button>
      `;

      listaArmas.appendChild(div);
    });

  guardarLocal();
}

// ===================== GUARDAR EN LOCALSTORAGE =====================
function guardarLocal() {
  localStorage.setItem("armas", JSON.stringify(armas));
}

// ===================== AÑADIR ARMAS =====================
formArmas.addEventListener("submit", (e) => {
  e.preventDefault();

  if (armaNombre.value.trim() === "" || armaPrecio.value <= 0) {
    alert("Completa los datos correctamente.");
    return;
  }

  armas.push({
    nombre: armaNombre.value,
    precio: Number(armaPrecio.value)
  });

  armaNombre.value = "";
  armaPrecio.value = "";

  renderArmas();
});

// ===================== ELIMINAR ARMAS =====================
listaArmas.addEventListener("click", (e) => {
  if (e.target.classList.contains("eliminar")) {
    const index = e.target.dataset.index;

    // animación antes de eliminar
    e.target.parentElement.classList.add("remove");

    setTimeout(() => {
      armas.splice(index, 1);
      renderArmas(filtroArmas.value);
    }, 300);
  }
});

// ===================== FILTRO DE ARMAS =====================
filtroArmas.addEventListener("input", () => {
  renderArmas(filtroArmas.value);
});

// ===================== FETCH: CARGAR DATOS EXTERNOS =====================
cargarDatosBtn.addEventListener("click", () => {
  estadoCarga.textContent = "Cargando datos...";

  fetch("data/data.json")
    .then(res => {
      if (!res.ok) throw new Error("Error al cargar JSON");
      return res.json();
    })
    .then(data => {
      estadoCarga.textContent = "Datos cargados";
      datosExternos.innerHTML = "";

      data.forEach(d => {
        const p = document.createElement("p");
        p.textContent = `${d.nombre} — ${d.precio}$`;
        datosExternos.appendChild(p);
      });
    })
    .catch(() => {
      estadoCarga.textContent = "Error al conectar con el JSON";
    });
    // ===================== BUSCADOR + FILTRO desde Data/data.json =====================
    (function () {
      const searchInput = document.getElementById("searchInput");
      const categoryFilter = document.getElementById("categoryFilter");
      const priceFilter = document.getElementById("priceFilter");
      const resetFilters = document.getElementById("resetFilters");
      const listaExternal = document.getElementById("listaArmasExternal");
      let armasExternas = [];

      function mostrarMensajeError(msg) {
        if (listaExternal) listaExternal.innerHTML = `<p>${msg}</p>`;
      }

      fetch("Data/data.json")
        .then(res => {
          if (!res.ok) throw new Error("No se pudo cargar Data/data.json");
          return res.json();
        })
        .then(data => {
          armasExternas = Array.isArray(data) ? data : [];
          populateCategories();
          renderExternal(armasExternas);
        })
        .catch(err => {
          console.error(err);
          mostrarMensajeError("Error cargando armas desde el JSON.");
        });

      function populateCategories() {
        if (!categoryFilter) return;
        const cats = Array.from(new Set(armasExternas.map(a => a.categoria).filter(Boolean))).sort();
        categoryFilter.innerHTML = '<option value="">Todas las categorías</option>' +
          cats.map(c => `<option value="${c}">${c}</option>`).join("");
      }

      function filterExternalArmas() {
        if (!listaExternal) return;
        const q = (searchInput?.value || "").trim().toLowerCase();
        const cat = categoryFilter?.value || "";
        const price = priceFilter?.value || "";

        const filtered = armasExternas.filter(a => {
          // búsqueda por nombre o categoría
          if (q) {
            const hay = (a.nombre || "").toLowerCase().includes(q) || (a.categoria || "").toLowerCase().includes(q);
            if (!hay) return false;
          }
          if (cat && a.categoria !== cat) return false;
          if (price) {
            const p = Number(a.precio || 0);
            if (price === "lt500" && !(p < 500)) return false;
            if (price === "500-1500" && !(p >= 500 && p <= 1500)) return false;
            if (price === "gt1500" && !(p > 1500)) return false;
          }
          return true;
        });

        renderExternal(filtered);
      }

      function renderExternal(list) {
        listaExternal.innerHTML = "";
        if (!list || list.length === 0) {
          listaExternal.innerHTML = "<p>No se encontraron armas.</p>";
          return;
        }

        list.forEach(a => {
          const card = document.createElement("div");
          card.className = "arma-card animate";
          card.innerHTML = `
            <div>
              <strong>${a.nombre}</strong>
              <div style="font-size:.9rem;color:#ccc">${a.categoria || "—"} — $${a.precio}</div>
            </div>
          `;
          listaExternal.appendChild(card);
        });
      }

      // listeners
      searchInput?.addEventListener("input", filterExternalArmas);
      categoryFilter?.addEventListener("change", filterExternalArmas);
      priceFilter?.addEventListener("change", filterExternalArmas);
      resetFilters?.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        if (categoryFilter) categoryFilter.value = "";
        if (priceFilter) priceFilter.value = "";
        filterExternalArmas();
      });

    })();
});

// ===================== INICIO =====================
renderArmas();
