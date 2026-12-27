(function () {
    "use strict";

    // Após um POST, a entrada do histórico vira GET: o F5 não reenvia o pedido nem gasta cota
    if ("submitted" in document.body.dataset) {
        history.replaceState(null, "", location.href);
    }

    var page = document.querySelector("[data-pagina]");
    var composer = document.querySelector("[data-composer]");
    var field = composer.querySelector("textarea");
    var submit = composer.querySelector("[data-submit]");
    var edit = composer.querySelector("[data-editar]");
    var total = composer.querySelector("[data-total]");
    var announcer = document.querySelector("[data-anuncio]");
    var mobile = window.matchMedia("(max-width: 767px)");
    var serverState = page.dataset.estado;
    var serverLabel = submit.textContent;

    function isCompact() {
        return page.dataset.estado === "resultado" || page.dataset.estado === "gerando";
    }

    // Sem suporte a field-sizing, a altura do campo compacto é ajustada aqui
    function fitField() {
        if (window.CSS && CSS.supports("field-sizing", "content")) {
            return;
        }
        field.style.height = "";
        if (isCompact()) {
            field.style.height = field.scrollHeight + "px";
        }
    }

    // Estado "gerando": barra compacta com o botão desabilitado e a folha em preparo
    function setGenerating(generating) {
        page.dataset.estado = generating ? "gerando" : serverState;
        submit.disabled = generating;
        submit.textContent = generating ? submit.dataset.rotulo : serverLabel;
        field.readOnly = generating;
        composer.setAttribute("aria-busy", String(generating));
        if (edit) {
            edit.disabled = generating;
        }
        document.querySelector("[data-preparo]").hidden = !generating;
        announcer.textContent = generating
            ? document.querySelector("[data-preparo-titulo]").textContent
            : "";
        document.querySelector("[data-pergunta]").hidden = serverState === "resultado" || generating;
        fitField();
    }

    composer.addEventListener("submit", function () {
        var quantity = composer.querySelector("input[name='quantity']:checked");
        if (total && quantity) {
            total.textContent = quantity.value + (quantity.value === "1" ? " card" : " cards");
        }
        setGenerating(true);
        window.scrollTo(0, 0);
    });

    // Ao voltar pelo histórico, o navegador pode restaurar a página presa em "gerando"
    window.addEventListener("pageshow", function (event) {
        if (event.persisted && page.dataset.estado === "gerando") {
            setGenerating(false);
        }
    });

    // Exemplos só preenchem o campo: nada é enviado, para não gastar a cota
    document.querySelectorAll("[data-exemplo]").forEach(function (example) {
        example.addEventListener("click", function () {
            field.value = example.textContent.trim();
            field.focus();
            fitField();
        });
    });

    // Celular, flashcards: "Editar" reabre o formulário completo, com tema e quantidade
    function openEditor() {
        serverState = "editando";
        serverLabel = submit.dataset.rotulo;
        page.dataset.estado = serverState;
        submit.textContent = serverLabel;
        document.querySelector("[data-pergunta]").hidden = false;
        document.querySelector("[data-resultado]").hidden = true;
        edit.hidden = true;
        fitField();
        field.focus();
    }

    if (edit) {
        edit.hidden = false;
        edit.addEventListener("click", openEditor);
        field.addEventListener("focus", function () {
            if (mobile.matches && page.dataset.estado === "resultado") {
                openEditor();
            }
        });
    }

    field.addEventListener("input", fitField);
    window.addEventListener("resize", fitField);
    fitField();
    if (document.fonts) {
        document.fonts.ready.then(fitField);
    }
})();
