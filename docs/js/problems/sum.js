import { randomIntBetween, mathNumberNode } from '../utils.js';

export class SumProblem {
    constructor() {
        this.a = randomIntBetween(-30, 30);
        this.b = randomIntBetween(-30, 30);
        this._answer = this.a + this.b;
    }

    get inputType() { return 'number'; }

    renderExpressionMathML() {
        return `
            ${mathNumberNode(this.a)}
            ${this.b >= 0 ? '<mo>+</mo>' : ''}
            ${mathNumberNode(this.b)}
        `;
    }

    renderMathML() {
        return `<math display="block"><mrow>${this.renderExpressionMathML()}</mrow></math>`;
    }

    checkAnswer(input) {
        const value = Number(input);
        return Number.isFinite(value) && value === this._answer;
    }

    renderAnswerMathML() {
        return mathNumberNode(this._answer);
    }

    renderWrongAnswerMathML(input) {
        const value = Number(input);
        return Number.isFinite(value) ? mathNumberNode(value) : `<mtext>${input}</mtext>`;
    }
}
