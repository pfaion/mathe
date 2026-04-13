import { SumProblem } from './problems/sum.js';
import { ProductProblem } from './problems/product.js';
import { BinomialProblem } from './problems/binomial.js';

const PROBLEM_TYPES = [SumProblem, ProductProblem, BinomialProblem];

const state = {
    currentProblem: null,
    waitingForAnswer: true,
};

function createQuestion() {
    const ProblemType = PROBLEM_TYPES[Math.floor(Math.random() * PROBLEM_TYPES.length)];
    state.currentProblem = new ProblemType();
    state.waitingForAnswer = true;
}

function renderQuestion() {
    const questionElement = document.getElementById('question');
    questionElement.innerHTML = state.currentProblem.renderMathML();
}

function resetUiForQuestion() {
    const answerInput = document.getElementById('answer');
    const actionButton = document.getElementById('actionButton');
    const questionWrap = document.getElementById('questionWrap');
    const taskInstruction = document.getElementById('taskInstruction');
    const problem = state.currentProblem;

    taskInstruction.textContent = problem instanceof BinomialProblem ? 'Vereinfache den Term' : 'Berechne';

    if (problem.inputType === 'text') {
        answerInput.type = 'text';
        answerInput.inputMode = '';
        answerInput.step = '';
        answerInput.placeholder = 'z.B. 4x^2 + 12xy + 9y^2';
    } else {
        answerInput.type = 'number';
        answerInput.inputMode = 'numeric';
        answerInput.step = '1';
        answerInput.placeholder = '';
    }

    answerInput.value = '';
    answerInput.disabled = false;
    answerInput.focus();

    questionWrap.classList.remove('is-correct', 'is-wrong');
    actionButton.textContent = 'Prüfen';
    actionButton.className = 'btn btn-primary btn-lg w-100 action-btn';
}

function evaluateAnswer() {
    const answerInput = document.getElementById('answer');
    const actionButton = document.getElementById('actionButton');
    const questionElement = document.getElementById('question');
    const questionWrap = document.getElementById('questionWrap');

    const input = answerInput.value.trim();
    if (!input) return;

    const problem = state.currentProblem;
    const isCorrect = problem.checkAnswer(input);
    const expressionMathML = problem.renderExpressionMathML();
    const correctAnswerMathML = problem.renderAnswerMathML();

    if (isCorrect) {
        questionWrap.classList.remove('is-wrong');
        questionWrap.classList.add('is-correct');
        questionElement.innerHTML = `
            <math display="block"><mrow>${expressionMathML}</mrow></math>
            <math display="block"><mrow><mo>=</mo>${correctAnswerMathML}</mrow></math>
        `;
    } else {
        const wrongAnswerMathML = problem.renderWrongAnswerMathML(input);
        questionWrap.classList.remove('is-correct');
        questionWrap.classList.add('is-wrong');
        questionElement.innerHTML = `
            <math display="block"><mrow>${expressionMathML}</mrow></math>
            <math display="block">
                <mrow>
                    <mo>=</mo>${correctAnswerMathML}
                    ${wrongAnswerMathML ? `<mo>≠</mo>${wrongAnswerMathML}` : ''}
                </mrow>
            </math>
        `;
    }

    answerInput.disabled = true;
    actionButton.textContent = 'Nächste Aufgabe';
    actionButton.className = 'btn btn-success btn-lg w-100 action-btn';
    state.waitingForAnswer = false;
}

function nextQuestion() {
    createQuestion();
    renderQuestion();
    resetUiForQuestion();
}

function keepCardVisible() {
    if (window.innerWidth > 576) return;
    const card = document.querySelector('.trainer-card');
    if (card) {
        card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
}

function handleAction() {
    if (state.waitingForAnswer) {
        evaluateAnswer();
    } else {
        nextQuestion();
    }
}

function onFormSubmit(event) {
    event.preventDefault();
    handleAction();
}

function onGlobalKeydown(event) {
    if (event.key !== 'Enter' || state.waitingForAnswer) return;
    event.preventDefault();
    handleAction();
}

function main() {
    const form = document.getElementById('trainerForm');
    const answerInput = document.getElementById('answer');

    form.addEventListener('submit', onFormSubmit);
    document.addEventListener('keydown', onGlobalKeydown);
    answerInput.addEventListener('focus', () => {
        setTimeout(keepCardVisible, 220);
    });

    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', keepCardVisible);
    }

    nextQuestion();
}

document.addEventListener('DOMContentLoaded', main);
