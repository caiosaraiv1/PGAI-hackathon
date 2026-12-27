// Comportamentos da folha de resumo
(function () {
    "use strict";

    var sheet = document.querySelector(".resumo");
    if (!sheet) {
        return;
    }

    // Fórmula ou diagrama largos: reduz a fonte; se ainda não couber, a caixa rola e recebe foco
    var blocks = sheet.querySelectorAll("[data-bloco]");

    function fitBlocks() {
        blocks.forEach(function (box) {
            var content = box.querySelector("pre");
            content.style.fontSize = "";
            var available = box.clientWidth;
            if (!available) {
                return;
            }
            var size = parseFloat(getComputedStyle(content).fontSize);
            var minimum = box.classList.contains("bloco--formula") ? 24 : 12;
            if (content.offsetWidth > available) {
                size = Math.max(minimum, Math.floor(size * available / content.offsetWidth));
                content.style.fontSize = size + "px";
                // O recuo lateral não encolhe com a fonte: ajusta o que ainda sobrar
                while (size > minimum && content.offsetWidth > available) {
                    size -= 1;
                    content.style.fontSize = size + "px";
                }
            }
            if (box.scrollWidth > box.clientWidth) {
                box.setAttribute("tabindex", "0");
                box.setAttribute("role", "region");
                box.setAttribute("aria-label", box.dataset.bloco);
            } else {
                box.removeAttribute("tabindex");
                box.removeAttribute("role");
                box.removeAttribute("aria-label");
            }
        });
    }

    fitBlocks();
    window.addEventListener("resize", fitBlocks);
    if (document.fonts) {
        document.fonts.ready.then(fitBlocks);
        document.fonts.addEventListener("loadingdone", fitBlocks);
    }

    // "Nesta folha": destaca a seção visível
    var links = Array.prototype.slice.call(sheet.querySelectorAll(".indice a"));
    var sections = links.map(function (link) {
        return document.getElementById(link.hash.slice(1));
    });
    var chosen = null; // seção clicada, que vale até o usuário rolar por conta própria
    var scheduled = false;

    // A linha de leitura fica a um terço da janela e, na última tela de rolagem, desce até a base:
    // assim as seções do fim também são destacadas, mesmo sem chegar ao topo
    function visibleSection() {
        var height = window.innerHeight;
        var end = document.documentElement.scrollHeight - height;
        var ramp = Math.min(end, height);
        var progress = ramp > 0 ? Math.max(0, Math.min(1, (window.scrollY - end + ramp) / ramp)) : 0;
        var line = height / 3 + height * 2 / 3 * progress;
        var current = 0;
        sections.forEach(function (section, index) {
            if (section.getBoundingClientRect().top <= line) {
                current = index;
            }
        });
        return current;
    }

    function highlight() {
        scheduled = false;
        var current = chosen === null ? visibleSection() : chosen;
        links.forEach(function (link, index) {
            if (index === current) {
                link.setAttribute("aria-current", "true");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function schedule() {
        if (!scheduled) {
            scheduled = true;
            window.requestAnimationFrame(highlight);
        }
    }

    function release() {
        chosen = null;
        schedule();
    }

    links.forEach(function (link, index) {
        // Rola sem acrescentar "#secao" ao endereço, que iria junto no próximo envio do formulário
        link.addEventListener("click", function (event) {
            event.preventDefault();
            chosen = index;
            var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            sections[index].focus({ preventScroll: true });
            sections[index].scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
            highlight();
        });
    });

    if (links.length) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (type) {
            window.addEventListener(type, function (event) {
                if (!(event.target.closest && event.target.closest(".indice"))) {
                    release();
                }
            }, { passive: true });
        });
        highlight();
    }

    // "Criar flashcards" e "Criar exercício": um envio por vez
    var forms = sheet.querySelectorAll("form[data-continuar]");
    var announcer = document.querySelector("[data-anuncio]");
    var sending = false;

    function setSending(value) {
        sending = value;
        forms.forEach(function (form) {
            form.querySelector("button").disabled = value;
        });
    }

    forms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            if (sending) {
                event.preventDefault();
                return;
            }
            setSending(true);
            announcer.textContent = form.dataset.continuar;
        });
    });

    // Ao voltar pelo histórico, os botões não podem continuar desabilitados
    window.addEventListener("pageshow", function () {
        if (sending) {
            announcer.textContent = "";
        }
        setSending(false);
    });
})();
