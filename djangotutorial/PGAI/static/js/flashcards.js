(function () {
    "use strict";

    // Flashcards: vira ao clicar e navega entre os cards
    function setupDeck(deck) {
        var cards = Array.prototype.slice.call(deck.querySelectorAll("[data-card]"));
        var previous = deck.querySelector("[data-previous]");
        var next = deck.querySelector("[data-next]");
        var position = deck.querySelector("[data-position]");
        var reading = deck.querySelector("[data-leitura]");
        var current = 0;

        // A face oculta sai da leitura de tela (e, pelo CSS, fica invisível)
        function setFlipped(card, flipped) {
            card.classList.toggle("is-flipped", flipped);
            card.querySelector("[data-face='front']").setAttribute("aria-hidden", String(flipped));
            card.querySelector("[data-face='back']").setAttribute("aria-hidden", String(!flipped));
        }

        function show(index) {
            if (index < 0 || index >= cards.length || index === current) {
                return;
            }
            var focused = document.activeElement;
            var old = cards[current];
            setFlipped(old, false);
            old.hidden = true;
            current = index;
            cards[current].hidden = false;
            reading.textContent = "";
            position.textContent = (current + 1) + " de " + cards.length;
            previous.disabled = current === 0;
            next.disabled = current === cards.length - 1;
            deck.dataset.restantes = String(cards.length - 1 - current);

            // O foco não pode se perder no card escondido nem no botão desabilitado
            if (focused === old) {
                cards[current].focus();
            } else if ((focused === previous || focused === next) && focused.disabled) {
                (focused === previous ? next : previous).focus();
            }
        }

        cards.forEach(function (card) {
            // Durante o giro o card passa à frente das folhas (sem animação, o evento não dispara)
            var inner = card.querySelector(".flashcard__inner");
            function turning(event) {
                if (event.target === inner) {
                    card.classList.toggle("is-turning", event.type === "transitionrun");
                }
            }
            ["transitionrun", "transitionend", "transitioncancel"].forEach(function (name) {
                inner.addEventListener(name, turning);
            });
            card.addEventListener("click", function () {
                var flipped = !card.classList.contains("is-flipped");
                setFlipped(card, flipped);
                var face = card.querySelector(flipped ? "[data-face='back']" : "[data-face='front']");
                reading.textContent = (flipped ? "Verso: " : "Frente: ")
                    + face.querySelector(".flashcard__text").textContent;
            });
        });

        if (position) {
            previous.addEventListener("click", function () {
                show(current - 1);
            });
            next.addEventListener("click", function () {
                show(current + 1);
            });
            // Só com o foco no deck: não interfere na digitação do formulário
            deck.addEventListener("keydown", function (event) {
                if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
                    return;
                }
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    show(current + (event.key === "ArrowLeft" ? -1 : 1));
                }
            });
        }
    }

    document.querySelectorAll("[data-deck]").forEach(setupDeck);
})();
