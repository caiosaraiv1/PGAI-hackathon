/* Folha de exercícios: resposta no primeiro clique, explicação e "Criar outro exercício" */
(function () {
    "use strict";

    function setupExercise(exercise) {
        var options = Array.prototype.slice.call(exercise.querySelectorAll("[data-option]"));
        var correct = exercise.dataset.correct;
        var feedback = exercise.querySelector("[data-feedback]");
        var verdict = exercise.querySelector("[data-verdict]");
        var announcer = exercise.querySelector("[data-veredito-anuncio]");
        var answered = false;

        // Ícone no lugar da letra e a situação escrita acima do texto
        function mark(option, state, icon, label) {
            var letter = option.querySelector("[data-letra]");
            var situation = option.querySelector("[data-situacao]");
            var template = exercise.querySelector("template[data-icone='" + icon + "']");

            option.classList.add(state);
            letter.textContent = "";
            letter.appendChild(template.content.cloneNode(true));
            situation.textContent = option.dataset.option + " · " + label;
            situation.hidden = false;
        }

        function answer(chosen) {
            var isCorrect = chosen.dataset.option === correct;

            answered = true;
            options.forEach(function (option) {
                // aria-disabled em vez de disabled: o foco continua na alternativa escolhida
                option.setAttribute("aria-disabled", "true");
                if (option.dataset.option === correct) {
                    mark(option, "is-certa", "check", isCorrect ? "Sua resposta, certa" : "Resposta certa");
                }
            });
            if (!isCorrect) {
                mark(chosen, "is-errada", "x", "Sua resposta, errada");
            }

            verdict.textContent = isCorrect ? "Você acertou" : "A resposta certa é a " + correct;
            feedback.hidden = false;
            announcer.textContent = (isCorrect ? "" : "Sua resposta, errada. ") + verdict.textContent + ". "
                + exercise.querySelector("[data-explicacao]").textContent;
        }

        options.forEach(function (option) {
            option.addEventListener("click", function () {
                if (!answered) {
                    answer(option);
                }
            });
        });

        // Gera de novo pelo formulário da página, com o tema original (não o campo editado pela metade).
        // Durante o envio o botão do formulário fica desabilitado, e um segundo clique não faz nada.
        exercise.querySelector("[data-outro]").addEventListener("click", function () {
            var composer = document.querySelector("[data-composer]");
            var submit = composer.querySelector("[data-submit]");

            if (!submit.disabled) {
                composer.querySelector("textarea").value = exercise.dataset.tema;
                submit.click();
            }
        });
    }

    document.querySelectorAll("[data-exercise]").forEach(setupExercise);
})();
