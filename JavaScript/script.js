document.addEventListener("DOMContentLoaded", () => {

  // Helper
  const $ = (id) => document.getElementById(id);

  // 1️⃣ Función de bienvenida: pregunta por el nombre (prompt), guarda en localStorage y lo muestra en el header
  function bienvenida() {
    const key = "cracked_nombre";
    let nombre = localStorage.getItem(key);

    // pedir nombre si no existe
    if (!nombre) {
      try {
        nombre = prompt("¡Bienvenido! ¿Cuál es tu nombre?")?.trim() || "";
      } catch (e) {
        nombre = "";
      }
      if (nombre) localStorage.setItem(key, nombre);
    }

    // insertar/actualizar título en el header
    let titulo = document.getElementById("titulo");
    if (!titulo) {
      const header = document.querySelector("header") || document.body;
      titulo = document.createElement("h1");
      titulo.id = "titulo";
      titulo.style.margin = "0";
      titulo.style.fontSize = "1.1rem";
      titulo.setAttribute("aria-live", "polite");
      header.prepend(titulo);
    }

    titulo.innerText = nombre ? `Bienvenido, ${nombre}` : "Bienvenido a Cracked Arms";
  }
  bienvenida();

  // 2️⃣ Insertar dinámicamente la fecha actual en el footer
  function insertarFechaFooter() {
    const id = "fechaActual";
    let el = document.getElementById(id);
    if (!el) {
      const footer = document.querySelector("footer") || document.body;
      el = document.createElement("time");
      el.id = id;
      el.setAttribute("aria-label", "Fecha actual");
      footer.appendChild(el);
    }

    function actualizar() {
      const now = new Date();
      const opciones = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
      // Ej: "viernes, 7 de noviembre de 2025"
      el.textContent = now.toLocaleDateString("es-ES", opciones);
      el.setAttribute("datetime", now.toISOString());
    }

    // Actualiza ahora
    actualizar();

    // Calcular ms hasta la próxima medianoche local
    const ahora = new Date();
    const mañana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
    const msHastaMedianoche = mañana - ahora;

    // Programar primera actualización a medianoche y luego cada 24h
    setTimeout(function programarDiario() {
      actualizar();
      setInterval(actualizar, 24 * 60 * 60 * 1000);
    }, msHastaMedianoche);
  }
  insertarFechaFooter();

  // 3️⃣ Cambiar color de fondo de una sección con mouseover/mouseout
  const seccionInicio = $("inicio");
  if (seccionInicio) {
    seccionInicio.addEventListener("mouseover", () => {
      seccionInicio.style.background = "#d1f7c4";
    });
    seccionInicio.addEventListener("mouseout", () => {
      seccionInicio.style.background = "";
    });
  }

  // 4️⃣ Botón modo claro/oscuro (crea el botón si no existe y guarda preferencia)
  let modoBtn = $("modoBtn");
  if (!modoBtn) {
    const header = document.querySelector("header") || document.body;
    modoBtn = document.createElement("button");
    modoBtn.id = "modoBtn";
    modoBtn.type = "button";
    modoBtn.setAttribute("aria-pressed", "false");
    modoBtn.title = "Alternar modo claro/oscuro";
    header.appendChild(modoBtn);
  }

  function actualizarTextoModo() {
    if (document.body.classList.contains("dark-mode")) {
      modoBtn.textContent = "☀️ Modo claro";
      modoBtn.setAttribute("aria-pressed", "true");
    } else {
      modoBtn.textContent = "🌙 Modo oscuro";
      modoBtn.setAttribute("aria-pressed", "false");
    }
  }

  // Funciones para modo claro/oscuro
  function aplicarModo(modo) {
    // modo = 'light' | 'dark'
    if (modo === 'light') {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
      modoBtn.setAttribute('aria-pressed', 'true');
      modoBtn.innerText = '🌞 Modo claro';
    } else {
      document.body.classList.remove('light-mode');
      document.body.classList.add('dark-mode');
      modoBtn.setAttribute('aria-pressed', 'false');
      modoBtn.innerText = '🌙 Modo oscuro';
    }
    localStorage.setItem('crackedarms_modo', modo);
  }

  (function initModo() {
    modoBtn = modoBtn || document.getElementById('modoBtn');
    if (!modoBtn) return;
    // leer preferencia (por defecto dark)
    const modoGuardado = localStorage.getItem('crackedarms_modo') || 'dark';
    aplicarModo(modoGuardado);

    modoBtn.addEventListener('click', () => {
      const actual = document.body.classList.contains('light-mode') ? 'light' : 'dark';
      aplicarModo(actual === 'light' ? 'dark' : 'light');
    });
  })();

  // ================================
  // INTERACTIVIDAD Y EVENTOS
  // ================================

  // 5️⃣ Menú hamburguesa
  const menuIcon = $("menuIcon");
  const navMenu = $("navMenu");
  let overlay = document.querySelector(".menu-overlay");

  // Crear overlay si no existe
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "menu-overlay";
    document.body.appendChild(overlay);
  }

  function abrirMenu() {
    if (!navMenu) return;
    navMenu.classList.add("open");
    navMenu.setAttribute("aria-hidden", "false");
    if (menuIcon) menuIcon.setAttribute("aria-expanded", "true");
    overlay.classList.add("visible");
    // mover foco al primer enlace
    const firstLink = navMenu.querySelector("a");
    if (firstLink) firstLink.focus();
    document.body.style.overflow = "hidden";
  }

  function cerrarMenu() {
    if (!navMenu) return;
    navMenu.classList.remove("open");
    navMenu.setAttribute("aria-hidden", "true");
    if (menuIcon) menuIcon.setAttribute("aria-expanded", "false");
    overlay.classList.remove("visible");
    if (menuIcon) menuIcon.focus();
    document.body.style.overflow = "";
  }

  if (menuIcon && navMenu) {
    menuIcon.addEventListener("click", () => {
      const abierto = navMenu.classList.contains("open");
      abierto ? cerrarMenu() : abrirMenu();
    });

    // cerrar desde botón interno
    const closeBtn = navMenu.querySelector(".nav-close");
    if (closeBtn) closeBtn.addEventListener("click", cerrarMenu);

    // click fuera (overlay) cierra
    overlay.addEventListener("click", cerrarMenu);

    // cerrar con ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) cerrarMenu();
    });

    // cerrar al click en enlace (útil en móvil)
    navMenu.addEventListener("click", (e) => {
      if (e.target.tagName === "A") cerrarMenu();
    });
  }

  // 6️⃣ Slider / Galería simple (crea markup si no existe, soporta prev/next y swipe)
  (function initSlider() {
    const existingSlides = $("slides");
    let slidesContainer = existingSlides;
    let nextBtn = $("next");
    let prevBtn = $("prev");

    // Buscar imágenes ya presentes en .galeria-grid
    const galeriaImgs = Array.from(document.querySelectorAll(".galeria-grid img"));

    // Si no hay contenedor, crearlo
    if (!slidesContainer) {
      const section = document.querySelector(".hero") || document.body;
      const wrapper = document.createElement("div");
      wrapper.id = "sliderSection";
      wrapper.style.maxWidth = "var(--max-width)";
      wrapper.style.margin = "0 auto 40px";
      wrapper.style.padding = "0 20px";

      // Contenedor de slides
      slidesContainer = document.createElement("div");
      slidesContainer.id = "slides";
      slidesContainer.style.display = "flex";
      slidesContainer.style.overflow = "hidden";
      slidesContainer.style.width = "100%";
      slidesContainer.style.position = "relative";

      // Crear botones
      prevBtn = document.createElement("button");
      prevBtn.id = "prev";
      prevBtn.type = "button";
      prevBtn.textContent = "Anterior";
      prevBtn.style.marginRight = "8px";

      nextBtn = document.createElement("button");
      nextBtn.id = "next";
      nextBtn.type = "button";
      nextBtn.textContent = "Siguiente";

      const controls = document.createElement("div");
      controls.style.display = "flex";
      controls.style.justifyContent = "center";
      controls.style.gap = "8px";
      controls.style.marginTop = "12px";
      controls.appendChild(prevBtn);
      controls.appendChild(nextBtn);

      wrapper.appendChild(slidesContainer);
      wrapper.appendChild(controls);

      // Insertar después del hero si existe, sino al final del body
      if (section && section.parentNode) section.parentNode.insertBefore(wrapper, section.nextSibling);
      else document.body.appendChild(wrapper);
    } else {
      // Si existe, asegurar estilos mínimos
      slidesContainer.style.display = "flex";
      slidesContainer.style.overflow = "hidden";
      slidesContainer.style.width = "100%";
      // buscar botones si no existen
      if (!nextBtn) nextBtn = document.createElement("button"), nextBtn.id = "next", nextBtn.textContent = "Siguiente", nextBtn.type = "button", slidesContainer.insertAdjacentElement("afterend", nextBtn);
      if (!prevBtn) prevBtn = document.createElement("button"), prevBtn.id = "prev", prevBtn.textContent = "Anterior", prevBtn.type = "button", nextBtn.parentNode.insertBefore(prevBtn, nextBtn);
    }

    // Recolectar fuentes de las slides: si hay imágenes en galería, úsalas; si el contenedor ya tiene hijos, respétalos; si no, crea placeholders
    let slideSources = [];
    if (galeriaImgs.length) slideSources = galeriaImgs.map(img => ({ type: "img", src: img.src, alt: img.alt || "" }));

    // Si slidesContainer ya tiene children que parecen slides (img o div.slide), no sobreescribir
    const hasChildrenSlides = slidesContainer.children.length > 0;
    if (!hasChildrenSlides) {
      if (slideSources.length === 0) {
        // crear 3 placeholders
        slideSources = [
          { type: "placeholder", color: "#e11", text: "Slide 1" },
          { type: "placeholder", color: "#1e90ff", text: "Slide 2" },
          { type: "placeholder", color: "#2ecc71", text: "Slide 3" }
        ];
      }

      // crear elementos slide
      slideSources.forEach(src => {
        const s = document.createElement("div");
        s.className = "slide";
        s.style.minWidth = "100%";
        s.style.flex = "0 0 100%";
        s.style.display = "flex";
        s.style.alignItems = "center";
        s.style.justifyContent = "center";
        s.style.height = "320px";
        s.style.transition = "transform 0.35s ease";
        s.style.background = "rgba(255,255,255,0.03)";
        s.style.color = "var(--color-text)";

        if (src.type === "img") {
          const img = document.createElement("img");
          img.src = src.src;
          img.alt = src.alt || "";
          img.style.maxWidth = "100%";
          img.style.maxHeight = "100%";
          img.style.objectFit = "cover";
          s.appendChild(img);
        } else {
          s.style.background = src.color;
          s.style.color = "#fff";
          s.style.fontSize = "1.6rem";
          s.style.fontWeight = "600";
          s.textContent = src.text;
        }
        slidesContainer.appendChild(s);
      });
    }

    // Lógica de navegación
    const slides = slidesContainer;
    const total = slides.children.length;
    let index = 0;

    function showIndex(i) {
      index = (i + total) % total;
      slides.style.transition = "transform 0.45s ease";
      slides.style.transform = `translateX(-${index * 100}%)`;
    }

    // Inicializar estilos del contenedor interno para permitir transform
    slides.style.willChange = "transform";
    slides.style.transition = "transform 0.45s ease";
    showIndex(0);

    if (nextBtn) nextBtn.addEventListener("click", () => { showIndex(index + 1); if (typeof mostrarMensaje === "function") mostrarMensaje(`Mostrando imagen ${index + 1}`); });
    if (prevBtn) prevBtn.addEventListener("click", () => { showIndex(index - 1); if (typeof mostrarMensaje === "function") mostrarMensaje(`Mostrando imagen ${index + 1}`); });

    // Soporte táctil (swipe)
    let touchStartX = 0;
    let touchDeltaX = 0;
    slides.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      slides.style.transition = "none";
    }, { passive: true });
    slides.addEventListener("touchmove", (e) => {
      touchDeltaX = e.touches[0].clientX - touchStartX;
      slides.style.transform = `translateX(${ -index * 100 + (touchDeltaX / slides.clientWidth) * 100 }%)`;
    }, { passive: true });
    slides.addEventListener("touchend", () => {
      slides.style.transition = "transform 0.35s ease";
      if (Math.abs(touchDeltaX) > 50) {
        if (touchDeltaX < 0) showIndex(index + 1);
        else showIndex(index - 1);
      } else {
        showIndex(index);
      }
      touchStartX = 0;
      touchDeltaX = 0;
    });

    // Teclas izquierda/derecha para navegar cuando el slider tiene foco
    slides.tabIndex = 0;
    slides.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") showIndex(index + 1);
      if (e.key === "ArrowLeft") showIndex(index - 1);
    });

  })();

  // 7️⃣ Barra de progreso (scroll)
  const progressBar = $("progressBar");
  if (progressBar) {
    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = scrollPercent + "%";
    });
  }

  // 8️⃣ Mostrar alertas o mensajes personalizados
  function mostrarMensaje(texto) {
    const msg = document.createElement("div");
    msg.textContent = texto;
    msg.style.position = "fixed";
    msg.style.bottom = "20px";
    msg.style.left = "50%";
    msg.style.transform = "translateX(-50%)";
    msg.style.background = "#333";
    msg.style.color = "#fff";
    msg.style.padding = "10px 20px";
    msg.style.borderRadius = "6px";
    msg.style.opacity = "0";
    msg.style.transition = "opacity 0.5s";

    document.body.appendChild(msg);

    setTimeout(() => (msg.style.opacity = "1"), 100);
    setTimeout(() => {
      msg.style.opacity = "0";
      setTimeout(() => msg.remove(), 500);
    }, 2000);
  }

}); // DOMContentLoaded

// ================================
// CHAT: integración con RapidAPI (chatgpt-42)
// ================================
document.addEventListener("DOMContentLoaded", () => {
  const chatContainer = document.getElementById("chat-container");
  const userInput = document.getElementById("user-input");
  const sendBtn = document.getElementById("send-btn");

  if (!chatContainer || !userInput || !sendBtn) return;

  sendBtn.addEventListener("click", sendMessage);
  userInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendMessage(); });

  function addMessage(text, sender) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", sender);
    messageDiv.textContent = text;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  async function sendMessage() {
    // const message = userInput.value.trim();

    // if (message === "") return;
const message = JSON.stringify({
	messages: [
		{
			role: 'user',
			content: userInput.value.trim()
		}
	],
	web_access: false
});
    // addMessage(message, "user");
    userInput.value = "";

    const url = 'https://open-ai21.p.rapidapi.com/conversationllama';
    const options = {
      method: 'POST',
      headers: {
        'x-rapidapi-key': 'f778873164mshbd14da0bfba06d8p1eab3djsn888e67403762',
        'x-rapidapi-host': 'open-ai21.p.rapidapi.com',
        'Content-Type': 'application/json'
      },
      body: message
    };

    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error('Network response was not ok: ' + response.status);

      let botReply = "No he entendido tu pregunta.";
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        botReply = data.reply || data.result || data.output || data.text || JSON.stringify(data);
      } else {
        botReply = await response.text();
      }

      addMessage(botReply, "bot");

    } catch (error) {
      addMessage("⚠️ Error al conectar con el servicio. Inténtalo más tarde.", "bot");
      console.error(error);
    }
  }

});
