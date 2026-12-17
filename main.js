document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initNavSpy();
    initWorkHoverPreviews();
    initAvatarPixels();
    initAvatarSpin();
    initTitleScramble();
    initCardSpotlight();
    initClickSpark();
});

/* ── Nav ── */
function initNav() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const end = document.querySelector('.header-end');

    window.addEventListener('scroll', () => {
        header?.classList.toggle('scrolled', window.scrollY > 24);
    });

    if (toggle && end) {
        toggle.addEventListener('click', () => {
            const open = end.classList.toggle('open');
            toggle.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        end.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', () => {
                end.classList.remove('open');
                toggle.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const id = this.getAttribute('href');
            if (!id || id === '#') return;
            e.preventDefault();
            const target = document.querySelector(id);
            if (target) window.scrollTo({ top: target.offsetTop - 64, behavior: 'smooth' });
        });
    });
}

/* ── Avatar pixel shimmer ── */
function initAvatarPixels() {
    const canvas = document.querySelector('.avatar-pixels');
    const trigger = document.querySelector('.hero-visual');
    if (!canvas || !trigger) return;

    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = 6;
    const palettes = {
        dark: ['#f35c19', '#c9490f', '#7a3a1c'],
        light: ['#f35c19', '#e0762f', '#c9490f']
    };

    let pixels = [];
    let frame = null;
    let last = performance.now();

    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    function build() {
        const rect = canvas.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (!w || !h) return;

        canvas.width = w;
        canvas.height = h;

        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        const colors = palettes[theme] || palettes.dark;
        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) / 2;

        pixels = [];
        for (let x = 0; x < w; x += gap) {
            for (let y = 0; y < h; y += gap) {
                const dx = x - cx;
                const dy = y - cy;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > radius - 2) continue;

                pixels.push({
                    x,
                    y,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speed: rand(0.1, 0.9) * 0.04,
                    size: 0,
                    sizeStep: Math.random() * 0.4,
                    minSize: 0.5,
                    maxSize: rand(0.5, 2),
                    delay: reduced ? 0 : distance,
                    counter: 0,
                    counterStep: Math.random() * 4 + (w + h) * 0.01,
                    idle: false,
                    reverse: false,
                    shimmer: false
                });
            }
        }
    }

    function draw(p) {
        const offset = (2 - p.size) * 0.5;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x + offset, p.y + offset, p.size, p.size);
    }

    function appear(p) {
        p.idle = false;
        if (p.counter <= p.delay) {
            p.counter += p.counterStep;
            return;
        }
        if (p.size >= p.maxSize) p.shimmer = true;

        if (p.shimmer) {
            if (p.size >= p.maxSize) p.reverse = true;
            else if (p.size <= p.minSize) p.reverse = false;
            p.size += p.reverse ? -p.speed : p.speed;
        } else {
            p.size += p.sizeStep;
        }
        draw(p);
    }

    function disappear(p) {
        p.shimmer = false;
        p.counter = 0;
        if (p.size <= 0) {
            p.idle = true;
            return;
        }
        p.size -= 0.1;
        draw(p);
    }

    function animate(step) {
        frame = requestAnimationFrame(() => animate(step));

        const now = performance.now();
        const passed = now - last;
        if (passed < 1000 / 60) return;
        last = now - (passed % (1000 / 60));

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let allIdle = true;
        pixels.forEach(p => {
            step(p);
            if (!p.idle) allIdle = false;
        });

        if (allIdle) cancelAnimationFrame(frame);
    }

    function run(step) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => animate(step));
    }

    trigger.addEventListener('pointerenter', () => run(appear));
    trigger.addEventListener('pointerleave', () => run(disappear));

    new ResizeObserver(build).observe(canvas);
    new MutationObserver(build).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });

    build();
}

/* ── Avatar spin ── */
// El personaje da una vuelta al cargar y cada vez que se pasa el mouse por el avatar.
function initAvatarSpin() {
    const scene = document.querySelector('.avatar-scene');
    const trigger = document.querySelector('.hero-visual');
    if (!scene || !trigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const SPIN_MS = 1200;
    function spin() {
        if (scene.classList.contains('is-spinning')) return;
        scene.classList.add('is-spinning');
        setTimeout(() => scene.classList.remove('is-spinning'), SPIN_MS + 50);
    }

    trigger.addEventListener('pointerenter', spin);
    setTimeout(spin, 600);
}

/* ── Efectos (ideas de React Bits, reescritas en vanilla) ── */
// Scramble: los titulos de seccion se "descifran" al entrar en pantalla (ver Decrypted Text).
function initTitleScramble() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const GLYPHS = '01<>/_#$%&=+*';
    const STEPS = 16;

    function scramble(el) {
        const finalText = el.textContent;
        if (!finalText.trim()) return;
        let step = 0;
        let last = finalText;

        const tick = () => {
            // si el cambio de idioma (u otra cosa) reescribio el texto, se corta
            if (el.textContent !== last) return;
            const revealed = Math.floor((step / STEPS) * finalText.length);
            let out = '';
            for (let i = 0; i < finalText.length; i++) {
                const ch = finalText[i];
                out += (i < revealed || ch === ' ') ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            el.textContent = out;
            last = out;
            step++;
            if (step <= STEPS) setTimeout(tick, 32);
            else el.textContent = finalText;
        };
        tick();
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            io.unobserve(entry.target);
            scramble(entry.target);
        });
    }, { threshold: 0.8 });

    document.querySelectorAll('.block-title').forEach(el => io.observe(el));
}

// Spotlight: el brillo de la tarjeta sigue al puntero (ver Spotlight Card).
function initCardSpotlight() {
    document.querySelectorAll('.work-item').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });
}

// Chispas de pixeles al hacer clic (ver Click Spark).
function initClickSpark() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const COUNT = 8;
    document.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        for (let i = 0; i < COUNT; i++) {
            const angle = (Math.PI * 2 * i) / COUNT + Math.random() * 0.4;
            const dist = 18 + Math.random() * 16;
            const dot = document.createElement('span');
            dot.className = 'pixel-spark';
            dot.style.left = `${e.clientX - 2}px`;
            dot.style.top = `${e.clientY - 2}px`;
            document.body.appendChild(dot);
            dot.animate([
                { transform: 'translate(0, 0)', opacity: 1 },
                { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`, opacity: 0 }
            ], { duration: 480, easing: 'steps(6, end)' }).onfinish = () => dot.remove();
        }
    });
}

function initNavSpy() {
    const sections = document.querySelectorAll('section[id]');
    const links = document.querySelectorAll('.nav-link');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            links.forEach(link => {
                link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sections.forEach(s => observer.observe(s));
}

function initWorkHoverPreviews() {
    document.querySelectorAll('.work-thumb--hover').forEach(thumb => {
        const media = thumb.querySelector('.work-thumb__preview [data-src]');
        if (!media) return;
        const isVideo = media.tagName === 'VIDEO';
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const loadPreview = () => {
            if (media.dataset.loaded) return;
            media.dataset.loaded = 'true';

            const markReady = () => thumb.classList.add('work-thumb--ready');
            media.addEventListener(isVideo ? 'loadeddata' : 'load', markReady, { once: true });
            media.addEventListener('error', markReady, { once: true });
            media.src = media.dataset.src;

            if (isVideo) media.load();
            else if (media.complete && media.naturalWidth > 0) markReady();
        };

        thumb.addEventListener('mouseenter', loadPreview);
        thumb.addEventListener('focusin', loadPreview);

        if (isVideo && !reduced) {
            const play = () => { loadPreview(); media.play().catch(() => {}); };
            const stop = () => { media.pause(); media.currentTime = 0; };
            thumb.addEventListener('mouseenter', play);
            thumb.addEventListener('focusin', play);
            thumb.addEventListener('mouseleave', stop);
            thumb.addEventListener('focusout', stop);
        }
    });
}

/* ── i18n ── */
const translations = {
    es: {
        logo_sub: 'leonel gallo',
        nav_about: 'Perfil',
        nav_experience: 'Trayectoria',
        nav_projects: 'Proyectos',
        nav_contact: 'Contacto',
        skip_content: 'Saltar al contenido',
        hero_name: 'Leonel Gallo',
        hero_alias: 'Tolei',
        hero_subtitle: 'Analista de soporte técnico en Thomson Reuters. Bejerman, SQL Server y herramientas internas.',
        term_cmd1: 'whoami',
        term_out1: 'leonel.gallo · buenos aires',
        term_cmd2: 'stack --brief',
        term_out2: 'soporte técnico · sql-server · t-sql · csharp · dotnet · python · powershell',
        term_cmd3: 'st2 status',
        term_out3: '4 módulos activos · web · sql · chile · powershell',
        hero_cta_projects: 'Ver proyectos',
        hero_cta_cv: 'Ver CV',
        chip_sql: 'SQL Server',
        chip_dotnet: '.NET',
        chip_csharp: 'C#',
        chip_batch: 'Batch',
        chip_ps: 'PowerShell',
        chip_tsql: 'T-SQL',
        chip_python: 'Python',
        about_eyebrow: '// perfil',
        about_title: 'Perfil',
        about_p1: 'Analista de soporte técnico. Criterio de trabajo: incidentes resueltos de raíz, entornos estables y casos documentados para quien retome el seguimiento.',
        about_p2: 'En <strong>Thomson Reuters</strong>, soporte técnico de <strong>Bejerman</strong> a empresas y estudios contables: instalaciones, SQL Server y operación de mesa de ayuda.',
        about_p3: '<strong>ST2</strong> (Soluciones Tecnológicas) es una suite interna en <strong>C# / .NET</strong> y PowerShell: portal web del agente, herramientas SQL de escritorio, backups Chile (LpContab / LpRemu) y consola de campo. Cubre planillas, blanqueo, PDFs, backups, trazas y diagnóstico de instalaciones.',
        st2_disclaimer: 'Las herramientas ST2 no representan productos ni posiciones oficiales de Thomson Reuters.',
        note_label: '// enfoque',
        note_body: 'Herramientas compartidas y procedimientos consistentes, en lugar de conocimiento que queda en una sola persona. La suite se mantiene activa y se publica por módulo en GitHub.',
        exp_eyebrow: '// carrera',
        exp_title: 'Trayectoria',
        exp_present: 'hoy',
        exp_tr_title: 'Analista de Soporte Técnico',
        exp_tr_b1: 'Soporte técnico de Bejerman a empresas y estudios contables: incidentes, instalaciones y consultas.',
        exp_tr_b2: 'SQL Server en producción: bases, backups, scripts y trazas.',
        exp_tr_b3: 'Diseño y mantenimiento de ST2, la suite que usa la mesa de ayuda día a día.',
        exp_9z_title: 'DBA & IT Support',
        exp_9z_b1: 'SQL y servidores para plataforma de gaming competitivo.',
        exp_9z_b2: 'Usuarios VIP, monitoreo y disponibilidad.',
        exp_9z_b3: 'Coordinación con operaciones en entornos de alta carga.',
        exp_gms_title: 'Data Entry Specialist',
        exp_gms_b1: 'Ingreso y validación de datos con alta precisión.',
        exp_gms_b2: 'Control de consistencia en bases operativas.',
        exp_brinks_title: 'Data Entry',
        exp_brinks_b1: 'Carga y control de documentación operativa.',
        exp_brinks_b2: 'Validación de registros y conciliación de información.',
        projects_eyebrow: '// builds',
        projects_title: 'Proyectos',
        projects_lead: 'Suite <strong>ST2</strong> para la mesa de ayuda, más dos juegos personales. Iniciativa interna; no es un producto de Thomson Reuters.',
        projects_disclaimer: 'Las herramientas ST2 no representan productos ni posiciones oficiales de Thomson Reuters.',
        group_st2: 'Suite ST2',
        group_personal: 'Personal',
        link_live: 'st2.tolei.dev ↗',
        link_web_repo: 'ST2-WEB ↗',
        link_sql_repo: 'ST2-Herramientas-SQL ↗',
        link_chile_repo: 'ST2-Chile ↗',
        link_bat_repo: 'ST2-BAT ↗',
        link_play: 'jugar ↗',
        proj_st2web_title: 'ST2 WEB',
        proj_st2web_badge: 'Versión actual',
        proj_st2web_tag_sheets: 'Planillas',
        proj_st2web_tag_blanqueo: 'Blanqueo',
        proj_st2web_tag_portal: 'Portal',
        proj_st2web_p1: 'Portal del agente en el navegador: planillas (transferencia, referral I+D, oportunidad), blanqueo de accesos, generador de PDFs A4, Portal Cliente, THOM, AI Platform y panel de accesos por usuario.',
        proj_st2web_stack_prev: '· antes: WPF · WebView2 · SQLite',
        proj_st2web_prev_label: 'Antes: escritorio (.exe)',
        proj_sbbackup_badge_profiler: 'Profiler',
        proj_sbbackup_badge_schedule: 'Programado',
        proj_sbbackup_badge_ai: 'IA',
        proj_sbbackup_title: 'ST2 — Herramientas SQL',
        proj_sbbackup_p1: 'App Windows para bases Bejerman: conexión por registro, backup y restore, backups programados, editor T-SQL con scripts frecuentes, traza tipo Profiler (Extended Events) e IA que explica consultas y errores con el esquema de la base.',
        proj_chile_tag_backup: 'Backup',
        proj_chile_tag_chile: 'Chile',
        proj_chile_title: 'ST2 Chile — Backups',
        proj_chile_p1: 'App Windows enfocada solo en backups de LpContab (Contabilidad) y LpRemu (Remuneraciones): detecta instancias SQL locales, conecta, verifica las dos bases y genera .bak + ZIP listo para llevar.',
        proj_st2bat_title: 'ST2 BAT — Mantenimiento Bejerman',
        proj_st2bat_p1: 'Consola de campo en PowerShell 5.1: planilla técnica, registración (DLL, Crystal, TLB, DCUBE), herramientas TEC y informe de sesión. Entregable ST2-PS.bat, sin instalar nada en el puesto.',
        proj_game_title: 'Referral Runner',
        proj_game_badge: 'Personal',
        proj_game_p1: 'Runner en el navegador inspirado en el dino de Chrome, ambientado en la oficina: pasillo, mails, tickets y reuniones. JavaScript y Canvas 2D.',
        proj_bej_title: 'ST² Bejermancia',
        proj_bej_p1: 'RPG idle de combate automático en pixel art, dentro de la suite ST2: armás un grupo de hasta 3 héroes (8 clases, de caballero y hechicera a cocinero y pescador) que pelea solo mientras progresás. Hecho a mano en JavaScript, sin motor ni librerías: unas 9.500 líneas sobre Canvas 2D.',
        proj_bej_p2: '240 stages en 4 dificultades (Normal, Pesadilla, Infierno y Tormento), 6 actos por dificultad con jefes y un acto final secreto. Botín en 10 rarezas con afijos y equipamiento por ranura, mascotas, habilidades y progreso offline de hasta 8 horas. Escenas de historia con voz, música y efectos generados con IA, y ranking online: sin cuenta, solo un nombre.',
        contact_eyebrow: '// contacto',
        contact_title: 'Contacto',
        contact_subtitle: 'Consultas técnicas, herramientas de soporte u oportunidades en IT.',
        contact_email_label: 'email',
        contact_email_value: 'leonelgallo@gmail.com',
        footer_text: 'Tolei · Leonel Gallo · Buenos Aires'
    },
    en: {
        logo_sub: 'leonel gallo',
        nav_about: 'Profile',
        nav_experience: 'Career',
        nav_projects: 'Projects',
        nav_contact: 'Contact',
        skip_content: 'Skip to content',
        hero_name: 'Leonel Gallo',
        hero_alias: 'Tolei',
        hero_subtitle: 'Technical Support Analyst at Thomson Reuters. Bejerman, SQL Server and internal tooling.',
        term_cmd1: 'whoami',
        term_out1: 'leonel.gallo · buenos aires',
        term_cmd2: 'stack --brief',
        term_out2: 'technical support · sql-server · t-sql · csharp · dotnet · python · powershell',
        term_cmd3: 'st2 status',
        term_out3: '4 active modules · web · sql · chile · powershell',
        hero_cta_projects: 'View projects',
        hero_cta_cv: 'View CV',
        chip_sql: 'SQL Server',
        chip_dotnet: '.NET',
        chip_csharp: 'C#',
        chip_batch: 'Batch',
        chip_ps: 'PowerShell',
        chip_tsql: 'T-SQL',
        chip_python: 'Python',
        about_eyebrow: '// profile',
        about_title: 'Profile',
        about_p1: 'Technical support analyst. Working standard: root-cause resolution, stable environments, and documented cases for whoever picks up the incident next.',
        about_p2: 'At <strong>Thomson Reuters</strong>, technical support for <strong>Bejerman</strong> to companies and accounting firms: installs, SQL Server and help-desk operations.',
        about_p3: '<strong>ST2</strong> (Technical Solutions) is an internal suite in <strong>C# / .NET</strong> and PowerShell: agent web portal, desktop SQL tools, Chile backups (LpContab / LpRemu) and a field console. It covers case sheets, access wipe requests, PDFs, backups, traces and install diagnostics.',
        st2_disclaimer: 'ST2 tools do not represent official Thomson Reuters products or positions.',
        note_label: '// approach',
        note_body: 'Shared tools and consistent procedures, rather than knowledge that stays with one person. The suite is actively maintained and published per module on GitHub.',
        exp_eyebrow: '// career',
        exp_title: 'Career',
        exp_present: 'now',
        exp_tr_title: 'Technical Support Analyst',
        exp_tr_b1: 'Bejerman technical support for companies and accounting firms: incidents, installs and queries.',
        exp_tr_b2: 'SQL Server in production: databases, backups, scripts and traces.',
        exp_tr_b3: 'Design and upkeep of ST2, the suite the help desk uses every day.',
        exp_9z_title: 'DBA & IT Support',
        exp_9z_b1: 'SQL and servers for a competitive gaming platform.',
        exp_9z_b2: 'VIP users, monitoring and availability.',
        exp_9z_b3: 'Coordination with operations in high-load environments.',
        exp_gms_title: 'Data Entry Specialist',
        exp_gms_b1: 'Data entry and validation with high accuracy.',
        exp_gms_b2: 'Consistency control in operational databases.',
        exp_brinks_title: 'Data Entry',
        exp_brinks_b1: 'Loading and control of operational documentation.',
        exp_brinks_b2: 'Record validation and information reconciliation.',
        projects_eyebrow: '// builds',
        projects_title: 'Projects',
        projects_lead: '<strong>ST2</strong> suite for the help desk, plus two personal games. Internal initiative; not a Thomson Reuters product.',
        projects_disclaimer: 'ST2 tools do not represent official Thomson Reuters products or positions.',
        group_st2: 'ST2 Suite',
        group_personal: 'Personal',
        link_live: 'st2.tolei.dev ↗',
        link_web_repo: 'ST2-WEB ↗',
        link_sql_repo: 'ST2-Herramientas-SQL ↗',
        link_chile_repo: 'ST2-Chile ↗',
        link_bat_repo: 'ST2-BAT ↗',
        link_play: 'play ↗',
        proj_st2web_title: 'ST2 WEB',
        proj_st2web_badge: 'Current version',
        proj_st2web_tag_sheets: 'Case sheets',
        proj_st2web_tag_blanqueo: 'Access wipe',
        proj_st2web_tag_portal: 'Portal',
        proj_st2web_p1: 'Agent portal in the browser: case sheets (transfers, R&D referrals, sales opportunities), access wipe requests, A4 PDF generator, Portal Cliente, THOM, AI Platform and per-user access admin.',
        proj_st2web_stack_prev: '· previously: WPF · WebView2 · SQLite',
        proj_st2web_prev_label: 'Before: desktop (.exe)',
        proj_sbbackup_badge_profiler: 'Profiler',
        proj_sbbackup_badge_schedule: 'Scheduled',
        proj_sbbackup_badge_ai: 'AI',
        proj_sbbackup_title: 'ST2 — SQL Tools',
        proj_sbbackup_p1: 'Windows app for Bejerman databases: registry-based connection, backup and restore, scheduled backups, T-SQL editor with frequent scripts, Profiler-style Extended Events trace, and AI that explains queries and errors using the live schema.',
        proj_chile_tag_backup: 'Backup',
        proj_chile_tag_chile: 'Chile',
        proj_chile_title: 'ST2 Chile — Backups',
        proj_chile_p1: 'Windows app focused only on backups of LpContab (Accounting) and LpRemu (Payroll): discovers local SQL instances, connects, verifies both databases and produces .bak + ZIP ready to take.',
        proj_st2bat_title: 'ST2 BAT — Bejerman Maintenance',
        proj_st2bat_p1: 'Field console in PowerShell 5.1: technical worksheet, component registration (DLL, Crystal, TLB, DCUBE), TEC tools and session report. Shipped as ST2-PS.bat with nothing to install on the workstation.',
        proj_game_title: 'Referral Runner',
        proj_game_badge: 'Personal',
        proj_game_p1: 'Browser runner inspired by Chrome\'s dino game, set in the office: hallway, emails, tickets and meetings. JavaScript and Canvas 2D.',
        proj_bej_title: 'ST² Bejermancia',
        proj_bej_p1: 'Idle auto-battler RPG in pixel art, inside the ST2 suite: you build a party of up to 3 heroes (8 classes, from knight and sorceress to chef and fisherman) that fights on its own while you progress. Hand-written JavaScript, no engine or libraries: about 9,500 lines on Canvas 2D.',
        proj_bej_p2: '240 stages across 4 difficulties (Normal, Nightmare, Inferno and Torment), 6 acts per difficulty with bosses and a secret final act. Loot in 10 rarities with affixes and per-slot gear, pets, skills and up to 8 hours of offline progress. Story scenes with voice acting, music and sound effects generated with AI, and an online ranking: no account, just a name.',
        contact_eyebrow: '// contact',
        contact_title: 'Contact',
        contact_subtitle: 'Technical queries, support tooling or IT opportunities.',
        contact_email_label: 'email',
        contact_email_value: 'leonelgallo@gmail.com',
        footer_text: 'Tolei · Leonel Gallo · Buenos Aires'
    }
};

let currentLang = 'es';

const CV_FILES = {
    es: 'assets/cv/leonel-gallo-2026.pdf',
    en: 'assets/cv/leonel-gallo-2026-en.pdf'
};
const CV_PAGES = {
    es: 'cv.html',
    en: 'cv.html?lang=en'
};
const LANG_KEY = 'tolei-portfolio-lang';

function updateCvLinks(lang) {
    const file = CV_FILES[lang] || CV_FILES.es;
    const page = CV_PAGES[lang] || CV_PAGES.es;
    document.querySelectorAll('[data-cv-link]').forEach(el => {
        el.setAttribute('href', file);
        el.setAttribute('download', lang === 'en' ? 'Leonel-Gallo-CV-EN.pdf' : 'Leonel-Gallo-CV.pdf');
    });
    document.querySelectorAll('[data-cv-page]').forEach(el => {
        el.setAttribute('href', page);
        el.removeAttribute('target');
        el.removeAttribute('rel');
        el.removeAttribute('download');
    });
}

function applyTranslations(lang) {
    const dict = translations[lang];
    if (!dict) return;
    currentLang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const value = dict[el.getAttribute('data-i18n')];
        if (value) el.innerHTML = value;
    });

    updateCvLinks(lang);

    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        themeBtn.setAttribute(
            'aria-label',
            lang === 'en'
                ? (theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
                : (theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro')
        );
    }
}

const langToggle = document.querySelector('.lang-toggle');
if (langToggle) {
    const savedLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'es';
    langToggle.addEventListener('click', () => {
        const next = currentLang === 'es' ? 'en' : 'es';
        langToggle.setAttribute('data-lang', next);
        applyTranslations(next);
    });
    langToggle.setAttribute('data-lang', savedLang);
    applyTranslations(savedLang);
}

/* ── Theme ── */
const themeToggle = document.querySelector('.theme-toggle');
const THEME_KEY = 'tolei-portfolio-theme';

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0e0e0c' : '#f6f5f2');
    if (themeToggle) {
        themeToggle.setAttribute('data-theme', theme);
        themeToggle.setAttribute('aria-label', currentLang === 'en'
            ? (theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')
            : (theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'));
    }
    localStorage.setItem(THEME_KEY, theme);
}

if (themeToggle) {
    const saved = localStorage.getItem(THEME_KEY);
    applyTheme(saved || 'dark');

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    });
}
