// Tema claro/escuro. Carregado no <head>, sem defer, para a página já abrir na cor certa.
// Sem escolha salva, vale o tema do sistema.
(function () {
    "use strict";

    var KEY = "pgai-tema";
    var system = window.matchMedia("(prefers-color-scheme: dark)");
    var darkSheet = document.querySelector("[data-tema-escuro]");
    var systemMedia = darkSheet.media;
    var button = null;
    var choice = null;

    // O navegador pode bloquear o armazenamento: a troca funciona, só não é lembrada
    function readChoice() {
        try {
            var saved = localStorage.getItem(KEY);
            return saved === "claro" || saved === "escuro" ? saved : null;
        } catch (error) {
            return choice;
        }
    }

    function isDark() {
        return choice ? choice === "escuro" : system.matches;
    }

    function apply() {
        darkSheet.media = choice ? (choice === "escuro" ? "all" : "not all") : systemMedia;
        if (button) {
            var label = isDark() ? "Usar tema claro" : "Usar tema escuro";
            button.setAttribute("aria-label", label);
            button.title = label;
            button.querySelector("[data-icone-lua]").hidden = isDark();
            button.querySelector("[data-icone-sol]").hidden = !isDark();
        }
    }

    function refresh() {
        choice = readChoice();
        apply();
    }

    refresh();
    system.addEventListener("change", apply);
    // Mantém iguais as outras abas abertas e as páginas restauradas pelo histórico
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);

    document.addEventListener("DOMContentLoaded", function () {
        button = document.querySelector("[data-tema]");
        button.hidden = false;
        button.addEventListener("click", function () {
            choice = isDark() ? "claro" : "escuro";
            try {
                localStorage.setItem(KEY, choice);
            } catch (error) {
                // Segue valendo só nesta página
            }
            apply();
        });
        apply();
    });
})();
