/* =====================================================
   EdilNova - js/script.js
   ===================================================== */

const riduciMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. STILI DEGLI ELEMENTI CREATI DA JAVASCRIPT ---------- */
const stili = document.createElement("style");
stili.textContent = `
    

    @media (max-width: 900px) {
        .site-header .logo { margin-right: auto; }
        .js-menu .main-nav { display: none; }
        .js-menu .main-nav.is-open { display: block; max-height: 70vh; overflow-y: auto; }
        .js-menu .main-nav ul { flex-direction: column; font-size: 1rem; }
        .js-menu .hero,
        .js-menu .section { scroll-margin-top: 4.5rem; }
    }

    @media (max-width: 480px) {
        .js-menu .site-header > .button { display: none; }
    }

    .reveal { opacity: 0; }
    .reveal.is-visible { animation: entrata 0.6s ease both; }
    @keyframes entrata {
        from { opacity: 0; translate: 0 20px; }
        to   { opacity: 1; translate: 0 0; }
    }

    .project img[role="button"] { cursor: zoom-in; }
    .project img:focus-visible { outline-offset: -3px; }
    html:has(.lightbox[open]) { overflow: hidden; }
    .lightbox {
        width: min(92vw, 900px);
        padding: 0;
        border: 0;
        border-radius: var(--raggio);
        background: var(--antracite);
        color: var(--bianco);
        text-align: center;
    }
    .lightbox::backdrop { background: rgba(0, 0, 0, 0.8); }
    .lightbox img { width: 100%; max-height: 70vh; object-fit: contain; }
    .lightbox p { margin: 1rem; }
    .lightbox button { margin: 0 0 1rem; }

    .field-error { display: block; margin: -0.9rem 0 1rem; color: #b91c1c; }
    .contact-form [aria-invalid="true"] { outline: 2px solid #b91c1c; }
    .form-status { margin: 1rem 0 0; font-weight: 600; color: var(--antracite); }
`;
document.head.append(stili);

/* ---------- 2. MENU MOBILE ---------- */

function attivaMenu() {
    const header = document.querySelector(".site-header");
    const nav = document.querySelector(".main-nav");
    const pulsante = header?.querySelector(".menu-toggle");

    if (!header || !nav || !pulsante) return;

    nav.id = "menu-principale";
    pulsante.setAttribute("aria-controls", nav.id);

    document.documentElement.classList.add("js-menu");

    function imposta(aperto) {
        nav.classList.toggle("is-open", aperto);
        pulsante.setAttribute("aria-expanded", String(aperto));
        pulsante.setAttribute(
            "aria-label",
            aperto ? "Chiudi menu" : "Apri menu"
        );
    }

    imposta(false);

    pulsante.addEventListener("click", () => {
        imposta(!nav.classList.contains("is-open"));
    });

    header.addEventListener("click", (evento) => {
        if (evento.target.closest(".main-nav a")) {
            imposta(false);
        }
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && nav.classList.contains("is-open")) {
            imposta(false);
            pulsante.focus();
        }
    });
}


/* La navigazione fluida è già gestita da style.css (scroll-behavior). */

/* ---------- 3. ANIMAZIONI IN ENTRATA ---------- */
function attivaAnimazioni() {
    if (riduciMovimento || !("IntersectionObserver" in window)) return;

    const elementi = document.querySelectorAll(
        ".about > *, .services > h2, .service-card, .projects > h2, .project, .contact > *"
    );

    const osservatore = new IntersectionObserver((voci) => {
        voci.forEach((voce) => {
            if (!voce.isIntersecting) return;
            voce.target.classList.add("is-visible");
            osservatore.unobserve(voce.target);
        });
    }, { threshold: 0.1 });

    elementi.forEach((elemento) => {
        elemento.classList.add("reveal");
        osservatore.observe(elemento);
    });
}

/* ---------- 4. LIGHTBOX ---------- */
function attivaGalleria() {
    const immagini = document.querySelectorAll(".project img");
    const lightbox = document.createElement("dialog");
    if (!immagini.length || typeof lightbox.showModal !== "function") return;

    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-label", "Foto ingrandita");
    lightbox.innerHTML = `
        <img alt="">
        <p></p>
        <button type="button" class="button button-primary">Chiudi</button>
    `;
    document.body.append(lightbox);

    const fotoGrande = lightbox.querySelector("img");
    const didascalia = lightbox.querySelector("p");

    fotoGrande.addEventListener("error", () => {
        didascalia.textContent = "Immagine non disponibile.";
    });
    lightbox.querySelector("button").addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (evento) => {
        if (evento.target === lightbox) lightbox.close(); // clic sullo sfondo
    });

    immagini.forEach((immagine) => {
        const titolo = immagine.closest(".project").querySelector("h3").textContent;

        function apri() {
            didascalia.textContent = `${titolo} (progetto dimostrativo)`;
            fotoGrande.alt = immagine.alt;
            fotoGrande.src = immagine.src;
            lightbox.showModal();
        }

        immagine.tabIndex = 0;
        immagine.setAttribute("role", "button");
        immagine.setAttribute("aria-label", `Ingrandisci: ${titolo}`);
        immagine.addEventListener("click", apri);
        immagine.addEventListener("keydown", (evento) => {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                apri();
            }
        });
    });
}

/* ---------- 5. MODULO CONTATTI (DEMO, NESSUN INVIO) ---------- */
function attivaModulo() {
    const modulo = document.querySelector(".contact-form");
    if (!modulo) return;

    const pulsante = modulo.querySelector('button[type="button"]');
    const { nome, email, servizio, messaggio, privacy } = modulo.elements;

    // Campi obbligatori: il telefono è facoltativo
    const regole = [
        [nome, () => nome.value.trim() ? "" : "Inserisci nome e cognome."],
        [email, () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Inserisci un'email valida."],
        [servizio, () => servizio.value ? "" : "Scegli un servizio."],
        [messaggio, () => messaggio.value.trim() ? "" : "Descrivi il tuo progetto."],
        [privacy, () => privacy.checked ? "" : "Spunta la casella sulla privacy."]
    ];

    const stato = document.createElement("p");
    stato.className = "form-status";
    stato.setAttribute("role", "status");
    pulsante.after(stato);

    const controlli = regole.map(([campo, controlla]) => {
        const errore = document.createElement("small");
        errore.className = "field-error";
        errore.id = `errore-${campo.name}`;
        errore.hidden = true;
        (campo.closest(".privacy") || campo).after(errore);
        campo.setAttribute("aria-describedby", errore.id);

        function verifica() {
            const testo = controlla();
            errore.textContent = testo;
            errore.hidden = !testo;
            campo.setAttribute("aria-invalid", String(Boolean(testo)));
            return !testo;
        }

        campo.addEventListener("input", () => {
            stato.textContent = "";
            if (!errore.hidden) verifica();
        });

        return { campo, verifica };
    });

    function controllaTutto() {
        const sbagliati = controlli.filter((controllo) => !controllo.verifica());

        if (sbagliati.length) {
            stato.textContent = "Controlla i campi evidenziati.";
            sbagliati[0].campo.focus();
        } else {
            stato.textContent = "Dati compilati correttamente. Modulo dimostrativo: la richiesta non è stata inviata.";
        }
    }

    pulsante.addEventListener("click", controllaTutto);
    modulo.addEventListener("submit", (evento) => evento.preventDefault());
}

/* ---------- AVVIO ---------- */
attivaMenu();
attivaAnimazioni();
attivaGalleria();
attivaModulo();