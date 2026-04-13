import { randomIntBetween } from '../utils.js';
import {
    monomialKey,
    polyFromTerm,
    polyAdd,
    polyScale,
    polyMultiply,
    parsePoly,
    polysEqual,
    polyToMathML,
} from '../polynomial.js';

const VARIABLES = ['x', 'y', 'a', 'b'];

class Term {
    constructor(coeff, variable, exponent) {
        this.coeff = coeff;       // 1–9
        this.variable = variable; // 'x' | 'y' | 'a' | 'b'
        this.exponent = exponent; // 0–3 (0 = pure constant)
    }

    /** Return this term as a single-entry polynomial Map. */
    toPolynomial() {
        const vars = new Map();
        if (this.exponent > 0) {
            vars.set(this.variable, this.exponent);
        }
        return polyFromTerm(vars, this.coeff);
    }

    /** Render this term as inner MathML. */
    toMathML() {
        const showCoeff = this.exponent === 0 || this.coeff !== 1;

        if (this.exponent === 0) {
            return `<mn>${this.coeff}</mn>`;
        }
        let html = showCoeff ? `<mn>${this.coeff}</mn>` : '';
        if (this.exponent === 1) {
            html += `<mi>${this.variable}</mi>`;
        } else {
            html += `<msup><mi>${this.variable}</mi><mn>${this.exponent}</mn></msup>`;
        }
        return html;
    }
}

function randomTerm() {
    return new Term(
        randomIntBetween(1, 9),
        VARIABLES[randomIntBetween(0, VARIABLES.length - 1)],
        randomIntBetween(0, 3),
    );
}

export class BinomialProblem {
    constructor() {
        // Ensure at least one term has a variable (exponent > 0)
        let t1, t2;
        do {
            t1 = randomTerm();
            t2 = randomTerm();
        } while (t1.exponent === 0 && t2.exponent === 0);

        this._t1 = t1;
        this._t2 = t2;
        this._formulaType = Math.random() < 0.5 ? 'square' : 'difference';
        this._answer = this._computeAnswer();
    }

    get inputType() { return 'text'; }

    _computeAnswer() {
        const p1 = this._t1.toPolynomial();
        const p2 = this._t2.toPolynomial();
        if (this._formulaType === 'square') {
            // (T1 + T2)^2 = T1^2 + 2*T1*T2 + T2^2
            return polyAdd(
                polyAdd(polyMultiply(p1, p1), polyScale(polyMultiply(p1, p2), 2)),
                polyMultiply(p2, p2),
            );
        } else {
            // (T1 + T2)*(T1 - T2) = T1^2 - T2^2
            return polyAdd(polyMultiply(p1, p1), polyScale(polyMultiply(p2, p2), -1));
        }
    }

    renderExpressionMathML() {
        const t1 = this._t1.toMathML();
        const t2 = this._t2.toMathML();
        if (this._formulaType === 'square') {
            return `
                <msup>
                    <mrow><mo>(</mo>${t1}<mo>+</mo>${t2}<mo>)</mo></mrow>
                    <mn>2</mn>
                </msup>
            `;
        } else {
            return `
                <mrow><mo>(</mo>${t1}<mo>+</mo>${t2}<mo>)</mo></mrow>
                <mo>&#x22C5;</mo>
                <mrow><mo>(</mo>${t1}<mo>&#x2212;</mo>${t2}<mo>)</mo></mrow>
            `;
        }
    }

    renderMathML() {
        return `<math display="block"><mrow>${this.renderExpressionMathML()}</mrow></math>`;
    }

    checkAnswer(input) {
        const parsed = parsePoly(input);
        if (!parsed) return false;
        return polysEqual(parsed, this._answer);
    }

    renderAnswerMathML() {
        return polyToMathML(this._answer);
    }

    renderWrongAnswerMathML() {
        // For algebraic answers the correct answer is shown; user's input stays
        // visible in the disabled text field.
        return '';
    }
}
