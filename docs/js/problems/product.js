import { randomIntBetween, mathNumberNode } from '../utils.js';

export class ProductProblem {
    constructor() {
        this.a = randomIntBetween(-10, 10);
        this.b = randomIntBetween(-10, 10);
        this._answer = this.a * this.b;
    }

    get inputType() { return 'number'; }

    renderExpressionMathML() {
        return `
            ${mathNumberNode(this.a)}
            <mo>⋅</mo>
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
