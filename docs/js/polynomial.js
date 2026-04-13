/**
 * A polynomial is represented as Map<string, number>
 * key: canonical monomial string, e.g. "", "x", "x^2", "xy", "x^2y^3"
 * value: coefficient (non-zero entries only when normalized)
 */

/** Build a canonical monomial key from a Map<variable, exponent>. */
export function monomialKey(vars) {
    return [...vars.entries()]
        .filter(([, e]) => e > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([v, e]) => e === 1 ? v : `${v}^${e}`)
        .join('');
}

/** Return a new polynomial with one term added. */
function polyAddTerm(poly, key, coeff) {
    const result = new Map(poly);
    result.set(key, (result.get(key) ?? 0) + coeff);
    return result;
}

/** Add two polynomials. */
export function polyAdd(p1, p2) {
    let result = new Map(p1);
    for (const [key, coeff] of p2) {
        result.set(key, (result.get(key) ?? 0) + coeff);
    }
    return result;
}

/** Scale a polynomial by a scalar factor. */
export function polyScale(p, factor) {
    const result = new Map();
    for (const [key, coeff] of p) {
        result.set(key, coeff * factor);
    }
    return result;
}

/** Multiply two polynomials. */
export function polyMultiply(p1, p2) {
    let result = new Map();
    for (const [key1, coeff1] of p1) {
        for (const [key2, coeff2] of p2) {
            const combinedVars = mergeKeys(key1, key2);
            const combinedKey = monomialKey(combinedVars);
            result.set(combinedKey, (result.get(combinedKey) ?? 0) + coeff1 * coeff2);
        }
    }
    return result;
}

/** Parse a monomial key string back into a Map<variable, exponent>. */
function parseKey(key) {
    const vars = new Map();
    const re = /([xyab])(?:\^(\d+))?/g;
    let m;
    while ((m = re.exec(key)) !== null) {
        const v = m[1];
        const e = m[2] ? parseInt(m[2]) : 1;
        vars.set(v, (vars.get(v) ?? 0) + e);
    }
    return vars;
}

/** Merge two monomial key strings into a combined variable map. */
function mergeKeys(key1, key2) {
    const vars = parseKey(key1);
    for (const [v, e] of parseKey(key2)) {
        vars.set(v, (vars.get(v) ?? 0) + e);
    }
    return vars;
}

/** Create a polynomial with a single term: coeff * (variable map). */
export function polyFromTerm(vars, coeff) {
    return new Map([[monomialKey(vars), coeff]]);
}

/** Compare two polynomials, ignoring terms with coefficient 0. */
export function polysEqual(p1, p2) {
    const nonZero = p => [...p.entries()].filter(([, c]) => c !== 0);
    const entries1 = nonZero(p1);
    const entries2 = nonZero(p2);
    if (entries1.length !== entries2.length) return false;
    for (const [key, coeff] of entries1) {
        if ((p2.get(key) ?? 0) !== coeff) return false;
    }
    return true;
}

/**
 * Parse a polynomial expression typed by the user.
 * Handles forms like: "4x^2 + 12xy - 9y^2", "x^2+2xy+y^2", "9", "-x"
 * Returns a Map or null if the input is unparseable.
 */
export function parsePoly(input) {
    const poly = new Map();
    const s = input.replace(/\s+/g, '');
    if (!s) return null;

    // Tokenize: each token is an optional sign + coefficient + variable factors
    // We prepend '+' if the string doesn't start with a sign
    const normalized = /^[+-]/.test(s) ? s : '+' + s;
    const termRe = /([+-])(\d*)([xyab][xyab^0-9]*|)/g;
    let matched = 0;
    let m;

    while ((m = termRe.exec(normalized)) !== null) {
        const [full, sign, coeffStr, varStr] = m;
        if (!coeffStr && !varStr) continue;

        const signFactor = sign === '-' ? -1 : 1;
        let coeff;
        if (coeffStr === '' && varStr === '') continue;
        if (coeffStr === '') {
            coeff = signFactor * 1;
        } else {
            coeff = signFactor * parseInt(coeffStr);
        }

        // Parse variable part: letters optionally followed by ^digit
        const vars = new Map();
        const varRe = /([xyab])(?:\^(\d+))?/g;
        let vm;
        while ((vm = varRe.exec(varStr)) !== null) {
            const v = vm[1];
            const e = vm[2] ? parseInt(vm[2]) : 1;
            vars.set(v, (vars.get(v) ?? 0) + e);
        }

        const key = monomialKey(vars);
        poly.set(key, (poly.get(key) ?? 0) + coeff);
        matched += full.length;
    }

    // Sanity check: did we consume roughly the whole string?
    if (matched < normalized.length - 1) return null;

    return poly;
}

/**
 * Render a polynomial as an inner MathML string (no <math> wrapper).
 * Terms are sorted by total degree (desc), then lexicographically by key.
 */
export function polyToMathML(poly) {
    const terms = [...poly.entries()]
        .filter(([, c]) => c !== 0)
        .sort(([k1], [k2]) => {
            const deg = key => [...parseKey(key).values()].reduce((s, e) => s + e, 0);
            return deg(k2) - deg(k1) || k2.localeCompare(k1);
        });

    if (terms.length === 0) return '<mn>0</mn>';

    let html = '';
    for (let i = 0; i < terms.length; i++) {
        const [key, coeff] = terms[i];
        const absCoeff = Math.abs(coeff);
        const isNeg = coeff < 0;

        if (i === 0) {
            if (isNeg) html += '<mo>−</mo>';
        } else {
            html += isNeg ? '<mo>−</mo>' : '<mo>+</mo>';
        }

        html += renderMonomialMathML(key, absCoeff);
    }
    return html;
}

/** Render a single monomial (key + absolute coefficient) as MathML. */
function renderMonomialMathML(key, absCoeff) {
    const vars = parseKey(key);
    const isConstant = vars.size === 0;

    if (isConstant) {
        return `<mn>${absCoeff}</mn>`;
    }

    let html = '';
    // Coefficient: omit if 1
    if (absCoeff !== 1) {
        html += `<mn>${absCoeff}</mn>`;
    }

    // Variable factors, sorted alphabetically
    for (const [v, e] of [...vars.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        if (e === 1) {
            html += `<mi>${v}</mi>`;
        } else {
            html += `<msup><mi>${v}</mi><mn>${e}</mn></msup>`;
        }
    }
    return html;
}
