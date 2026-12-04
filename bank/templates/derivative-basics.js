/* © 2026 Tim Banham. All rights reserved. */
(function (R) {
  'use strict';
  var add = R.add, need = R.need, N = R.N, coef = R.coef, xp = R.xp, poly = R.poly, lin = R.lin;

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function T(n, d) {                                       // exact number as TeX: 3, -\tfrac{1}{8}
    d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }
  function $(s) { return '$' + s + '$'; }
  function pw(n, d) {                                      // x to the power n/d
    var g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; }
    if (d === 1) return xp(n) || '1';
    return 'x^{' + n + '/' + d + '}';
  }
  function terms(list) {                                   // [[coefTeX(number or 'frac'), body], ...] -> "2x^{-1/2}+6x^{-3}+7"
    var s = '';
    list.forEach(function (t) {
      var c = t[0], body = t[1];
      if (c === 0) return;
      var neg = c < 0, a = Math.abs(c);
      var cs = (a === 1 && body) ? '' : N(a);
      s += (neg ? '-' : (s ? '+' : '')) + cs + body;
    });
    return s || '0';
  }
  function paren(s) { return '\\left(' + s + '\\right)'; }
  function mono(c, n) { return coef(c) === '' ? (xp(n) || '1') : (c === -1 ? '-' + (xp(n) || '1') : N(c) + xp(n)); }
  function wrapNeg(s) { return s.charAt(0) === '-' ? paren(s) : s; }

    function graph(r) {
    var a = r.pick([-2, -1]), b = r.pick([1, 2]), c = b + 1;
    var s0 = r.pick([-1, 1]), s1 = r.pick([-1, 1]), s2 = -s1;
    var yL = r.int(-1, 4), yR = r.int(-1, 4);
    need(Math.abs(yL - yR) >= 2);
    var y1 = yL - s0 * (a + 4), yb = yR + s1 * (b - a), yc = yR + s1 * (c - a), y4 = yc + s2 * (4 - c);
    var yf = r.int(-1, 4);
    need(yf !== yb && Math.abs(yf - yb) >= 2);
    var ys = [y1, yL, yR, yb, yc, y4, yf];
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    need(lo >= -3 && hi <= 6);
    var leftFilled = r.int(0, 1) === 1, fa = leftFilled ? yL : yR, oa = leftFilled ? yR : yL;
    var plot = '[[plot seg(-4,' + y1 + ')(' + a + ',' + yL + '); seg(' + a + ',' + yR + ')(' + c + ',' + yc + ')(4,' + y4 + '); ' +
      'dot(' + a + ',' + fa + ')(' + b + ',' + yf + '); open(' + a + ',' + oa + ')(' + b + ',' + yb + '); ' +
      'x=-4.5..4.5; y=' + Math.min(-1, lo - 1) + '..' + (hi + 1) + ']]';
    return { a: a, b: b, c: c, yL: yL, yR: yR, yb: yb, yf: yf, fa: fa, plot: plot };
  }
  function lim(x, side) { return '\\lim\\limits_{x\\to ' + x + (side ? '^{' + side + '}' : '') + '} f(x)'; }
  var DNE = 'DNE';

  add('t-lim-sided', function (r) {
    var g = graph(r), left = r.int(0, 1) === 1;
    var ans = left ? g.yL : g.yR, other = left ? g.yR : g.yL;
    return {
      prompt: 'The graph of $f$ is shown. Find $' + lim(g.a, left ? '-' : '+') + '$. ' + g.plot,
      answer: $(ans),
      wrong: [$(other), DNE, $(g.yb), $(g.yf), $(g.a), $(g.yb + 1)]
    };
  });

  add('t-lim-two-sided', function (r) {
    var g = graph(r);
    if (r.int(0, 1)) {                                     // at the jump: DNE
      return {
        prompt: 'The graph of $f$ is shown. Find $' + lim(g.a) + '$. Write DNE if the limit does not exist. ' + g.plot,
        answer: DNE,
        wrong: [$(g.yL), $(g.yR), $(g.yb), $(g.yf), '$0$']
      };
    }
    return {                                               // at the hole: the limit is the hole's height
      prompt: 'The graph of $f$ is shown. Find $' + lim(g.b) + '$. Write DNE if the limit does not exist. ' + g.plot,
      answer: $(g.yb),
      wrong: [$(g.yf), DNE, $(g.b), $(g.yL), $(g.yR)]
    };
  });

  add('t-lim-value', function (r) {
    var g = graph(r);
    if (r.int(0, 1)) {
      return {
        prompt: 'The graph of $f$ is shown. Find $f(' + g.b + ')$. ' + g.plot,
        answer: $(g.yf),
        wrong: [$(g.yb), DNE, $(g.b), $(g.yL), $(g.yR)]
      };
    }
    var other = g.fa === g.yL ? g.yR : g.yL;
    return {
      prompt: 'The graph of $f$ is shown. Find $f(' + g.a + ')$. ' + g.plot,
      answer: $(g.fa),
      wrong: [$(other), DNE, $(g.a), $(g.yb), $(g.yf)]
    };
  });

  add('t-lim-continuity', function (r) {
    var g = graph(r);
    return {
      prompt: 'The graph of $f$ is shown. List all $x$-values where $f$ is **not** continuous. ' + g.plot,
      answer: '$x=' + g.a + ',\\ ' + g.b + '$',
      wrong: ['$x=' + g.a + '$ only', '$x=' + g.b + '$ only', '$x=' + g.a + ',\\ ' + g.b + ',\\ ' + g.c + '$',
              '$x=' + g.b + ',\\ ' + g.c + '$', '$f$ is continuous everywhere']
    };
  });

    add('t-aroc-poly', function (r) {
    var cubic = r.int(0, 1) === 1, A = r.nz(-2, 3), B = r.int(-6, 6), C = r.int(-5, 5);
    var f = cubic ? function (x) { return x * x * x + B * x; } : function (x) { return A * x * x + B * x + C; };
    var fs = cubic ? poly([1, 0, B, 0]) : poly([A, B, C]);
    var x1 = r.int(-2, 1), x2 = x1 + r.int(2, 3), d = f(x2) - f(x1), dx = x2 - x1;
    need(d !== 0 && x1 + x2 !== 0 && Math.abs(d) !== dx);
    return {
      prompt: 'Find the exact average rate of change of $f(x)=' + fs + '$ on $[' + x1 + ',\\,' + x2 + ']$.',
      answer: $(T(d, dx)),
      wrong: [$(String(d)), $(T(dx, d)), $(T(-d, dx)), $(T(f(x2) + f(x1), dx)), $(T(d, x1 + x2))]
    };
  });

  add('t-aroc-rational', function (r) {
    var k = r.pick([6, 8, 10, 12, 15, 18, 20, 24]), c = r.int(1, 4), x1 = r.int(0, 3), x2 = x1 + r.int(1, 4);
    need(k % (x1 + c) === 0 && k % (x2 + c) === 0);
    var g1 = k / (x1 + c), g2 = k / (x2 + c), d = g2 - g1, dx = x2 - x1;
    need(d !== 0 && Math.abs(d) !== dx && dx > 1);
    return {
      prompt: 'Find the exact average rate of change of $g(x)=\\dfrac{' + k + '}{x+' + c + '}$ on $[' + x1 + ',\\,' + x2 + ']$.',
      answer: $(T(d, dx)),
      wrong: [$(T(-d, dx)), $(String(d)), $(T(dx, d)), $(T(g1 + g2, dx)), $(T(k, dx + c))]
    };
  });

    function hAt(a) { return a < 0 ? '(' + a + '+h)' : '(' + a + '+h)'; }
  add('t-ld-diff', function (r) {
    var A = r.pick([1, 2, 3, -1, -2]), B = r.nz(-6, 6), a = r.pick([-2, -1, 1, 2, 3]);
    var m = 2 * A * a + B, fa = A * a * a + B * a;
    need(m !== 0 && fa !== 0 && A * a + B !== 0 && A * a + B !== m && A * a * a !== fa);
    return {
      prompt: 'Let $f(x)=' + poly([A, B, 0]) + '$. Find and simplify $f' + hAt(a) + '-f(' + a + ')$.',
      answer: $(poly([A, m, 0], 'h')),
      wrong: [$(poly([A, m, fa], 'h')),                    // didn't subtract f(a)
              $(poly([A, B, 0], 'h')),                     // dropped the 2ah cross term
              $(poly([A, A * a + B, 0], 'h')),             // (a+h)^2 -> a^2 + ah + h^2
              $(poly([m, 0], 'h')),                        // lost the h^2 term
              $(poly([A, m, -2 * fa], 'h'))]               // sign slip subtracting f(a)
    };
  });

  add('t-ld-deriv', function (r) {
    var A = r.pick([1, 2, 3, -1, -2]), B = r.nz(-6, 6), a = r.pick([-2, -1, 1, 2, 3]);
    var m = 2 * A * a + B;
    need(m !== 0 && A + m !== 0 && A + m !== m);
    return {
      prompt: 'Let $f(x)=' + poly([A, B, 0]) + '$, so $f' + hAt(a) + '-f(' + a + ')=' + poly([A, m, 0], 'h') + '$. ' +
        'Use $f\'(a)=\\lim\\limits_{h\\to 0}\\dfrac{f(a+h)-f(a)}{h}$ to find $f\'(' + a + ')$.',
      answer: $(m),
      wrong: [$(poly([A, m], 'h')),                        // simplified but didn't take the limit
              $(A + m),                                    // plugged in h = 1
              '$0$', DNE,                                  // plugged h = 0 in before dividing
              $(A * a * a + B * a)]                        // gave f(a)
    };
  });

    add('t-pow-rewrite', function (r) {
    var root = r.pick([[1, 2, '\\sqrt{x}', false], [1, 3, '\\sqrt[3]{x}', false], [-1, 2, '\\sqrt{x}', true]]);
    var p = root[0], q = root[1];                          // power p/q
    var a = q * r.int(1, 4) * (r.int(0, 3) ? 1 : -1);      // coefficient divisible by q so a*p/q is whole
    var b = r.int(2, 6), n = r.int(2, 4), c = r.nz(-8, 9);
    var t1 = root[3] ? '\\dfrac{' + Math.abs(a) + '}{' + root[2] + '}' : (Math.abs(a) === 1 ? '' : Math.abs(a)) + root[2];
    var fx = (a < 0 ? '-' : '') + t1 + '-\\dfrac{' + b + '}{' + xp(n) + '}' + (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x';
    var k1 = a * p / q;                                    // whole number
    var right = terms([[k1, pw(p - q, q)], [b * n, pw(-n - 1, 1)], [c, '']]);
    return {
      prompt: 'Find the derivative of $f(x)=' + fx + '$.',
      answer: "$f'(x)=" + right + '$',
      wrong: ["$f'(x)=" + terms([[k1, pw(p, q)], [b * n, pw(-n - 1, 1)], [c, '']]) + '$',          // power not lowered
              "$f'(x)=" + terms([[k1, pw(p - q, q)], [-b * n, pw(-n - 1, 1)], [c, '']]) + '$',     // sign on -b/x^n
              "$f'(x)=" + terms([[k1, pw(p - q, q)], [b * n, pw(-n + 1, 1)], [c, '']]) + '$',      // -n+1 instead of -n-1
              "$f'(x)=" + terms([[a, pw(p - q, q)], [b * n, pw(-n - 1, 1)], [c, '']]) + '$',       // forgot to multiply by the power
              "$f'(x)=" + terms([[k1, pw(p - q, q)], [b * n, pw(-n - 1, 1)], [c, 'x']]) + '$']     // cx left alone
    };
  });

    add('t-prod-poly', function (r) {
    var p = r.pick([2, 3]), q = r.pick([2, 3]), A = r.nz(-3, 4), B = r.nz(-6, 6), C = r.nz(-3, 5), D = r.nz(-6, 6);
    var fz = [A].concat(zeros(p - 1)).concat([B]), gz = [C].concat(zeros(q - 2)).concat([D, 0]);
    function zeros(n) { var z = []; while (n-- > 0) z.push(0); return z; }
    var f = poly(fz), g = poly(gz);
    var fp = wrapNeg(mono(p * A, p - 1)), gp = poly([q * C].concat(zeros(q - 2)).concat([D]));
    var gpNoD = mono(q * C, q - 1);
    function pr(a, b, op, c, d) { return '$y\'=' + a + paren(b) + op + paren(c) + paren(d) + '$'; }
    return {
      prompt: 'Find the derivative of $y=' + paren(f) + paren(g) + '$.',
      answer: pr(fp, g, '+', f, gp),
      wrong: ['$y\'=' + fp + paren(gp) + '$',                                     // product of the derivatives
              pr(fp, g, '-', f, gp),                                              // quotient-rule sign
              pr(fp, g, '+', f, gpNoD),                                           // dropped the Dx term's derivative
              pr(paren(poly([p * A].concat(zeros(p - 2)).concat([B]))), g, '+', f, gp), // kept the constant B
              pr(fp, gp, '+', f, g)]                                              // derivatives swapped onto the wrong factors
    };
  });

    add('t-chain-power', function (r) {
    var kind = r.pick(['power', 'power', 'sqrt', 'cbrt']);
    var A = r.nz(-3, 5), B = r.nz(-7, 7), n = r.int(3, 6), m = r.pick([2, 3]);
    var inner, d;
    if (kind === 'power') { inner = poly([A, B, 0]); d = poly([2 * A, B]); }
    else { inner = poly([1].concat(m === 3 ? [0, B, 0] : [0, Math.abs(B) + 1])); d = m === 3 ? poly([3, 0, B]) : '2x'; }
    var U = paren(inner), Dp = paren(d);
    if (kind === 'power') {
      return {
        prompt: 'Use the chain rule to find $F\'(x)$ for $F(x)=' + U + '^{' + n + '}$.',
        answer: "$F'(x)=" + n + U + '^{' + (n - 1) + '}' + Dp + '$',
        wrong: ["$F'(x)=" + n + U + '^{' + (n - 1) + '}$',                       // no inner derivative
                "$F'(x)=" + n + Dp + '^{' + (n - 1) + '}$',                       // differentiated inside the power
                "$F'(x)=" + n + U + '^{' + (n + 1) + '}' + Dp + '$',
                "$F'(x)=" + U + '^{' + (n - 1) + '}' + Dp + '$',                  // dropped the n
                "$F'(x)=" + n + U + '^{' + n + '}' + Dp + '$']
      };
    }
    var root = kind === 'sqrt' ? '\\sqrt{' + inner + '}' : '\\sqrt[3]{' + inner + '}';
    var den = kind === 'sqrt' ? 2 : 3, ex = '^{' + (1 - den) + '/' + den + '}', h = '\\tfrac{1}{' + den + '}';
    return {
      prompt: 'Use the chain rule to find $G\'(x)$ for $G(x)=' + root + '$.',
      answer: "$G'(x)=" + h + U + ex + Dp + '$',
      wrong: ["$G'(x)=" + h + U + ex + '$',
              "$G'(x)=" + h + U + '^{1/' + den + '}' + Dp + '$',
              "$G'(x)=" + h + U + '^{' + (1 + den) + '/' + den + '}' + Dp + '$',
              "$G'(x)=" + h + Dp + ex + '$',
              "$G'(x)=" + U + ex + Dp + '$']
    };
  });

  add('t-chain-values', function (r) {
    var a = r.int(1, 4), b = r.int(1, 6);
    need(a !== b);
    var fa = r.int(-5, 7), fpa = r.nz(-6, 7), fpb = r.nz(-6, 7), gpa = r.nz(-4, 5), gpb = r.nz(-4, 5);
    var ans = fpb * gpa;
    var w = [fpa * gpa, fpb * gpb, fpb, fpb * b, fpa * gpb];
    need(w.every(function (v) { return v !== ans; }) && fpa !== fpb && gpa !== gpb);
    return {
      prompt: 'Let $H(x)=f\\bigl(g(x)\\bigr)$. Use the values to find $H\'(' + a + ')$. ' +
        '$$f(' + a + ')=' + fa + ',\\quad g(' + a + ')=' + b + ',\\quad f\'(' + a + ')=' + fpa + ',\\quad f\'(' + b + ')=' + fpb +
        ',\\quad g\'(' + a + ')=' + gpa + ',\\quad g\'(' + b + ')=' + gpb + '$$',
      answer: $(ans),
      wrong: w.map(function (v) { return $(v); })
    };
  });

    add('t-tangent-cubic', function (r) {
    var A = r.pick([1, -1, 2]), B = r.int(-4, 4), C = r.int(-5, 5), x0 = r.pick([-2, -1, 1, 2]);
    var m = 3 * A * x0 * x0 + 2 * B * x0, y0 = A * x0 * x0 * x0 + B * x0 * x0 + C, bb = y0 - m * x0;
    var m2 = A * x0 * x0 + B * x0;                         // forgot to multiply by the powers
    need(m !== 0 && bb !== 0 && y0 !== 0 && m !== y0 && m2 !== m && bb !== y0);
    return {
      prompt: 'Find the equation of the tangent line to $f(x)=' + poly([A, B, 0, C]) + '$ at $x=' + x0 + '$.',
      answer: '$y=' + lin(m, bb) + '$',
      wrong: ['$y=' + lin(m, y0) + '$', '$y=' + lin(m, -bb) + '$', '$y=' + lin(m2, y0 - m2 * x0) + '$',
              '$y=' + lin(y0, y0 - y0 * x0) + '$', '$y=' + lin(m, bb + 2 * m) + '$']
    };
  });

})(window.Review);

