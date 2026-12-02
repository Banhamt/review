/* © 2026 Tim Banham. All rights reserved. */
(function (R) {
  'use strict';
  var add = R.add, need = R.need, poly = R.poly, lin = R.lin, fac = R.fac;

    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function T(n, d) {                       // number as TeX: 3, -\tfrac{1}{8}
    d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }
  function $(s) { return '$' + s + '$'; }
  function P2(x, y) { return $('(' + x + ',\\,' + y + ')'); }
  function plusk(k) { return k === 0 ? '' : k > 0 ? '+' + k : String(k); }
  function cf(c) { return c === 1 ? '' : c === -1 ? '-' : String(c); }
  function sum(list) {                     // [[coef, 'ah'], ...] -> "4ah+2h^{2}+h"
    var s = '';
    list.forEach(function (t) {
      var c = t[0], v = t[1]; if (!c) return;
      var a = Math.abs(c);
      s += (c < 0 ? '-' : (s ? '+' : '')) + (a === 1 && v ? '' : String(a)) + v;
    });
    return s || '0';
  }
  function iv(a, ac, b, bc) {
    return (a === null ? '(-\\infty' : (ac ? '[' : '(') + a) + ',\\,' + (b === null ? '\\infty)' : b + (bc ? ']' : ')'));
  }
  function U() { return $([].slice.call(arguments).join('\\cup ')); }
  function table(xs, rows) {               // rows: [['f(x)', [..]], ...]
    var s = '$$\\begin{array}{c|' + xs.map(function () { return 'c'; }).join('') + '}x&' + xs.join('&');
    rows.forEach(function (r, i) { s += '\\\\' + (i ? '' : '\\hline ') + r[0] + '&' + r[1].join('&'); });
    return s + '\\end{array}$$';
  }
  function quad(r) { return { A: r.pick([1, 2, 3, -1, -2]), B: r.nz(-5, 5), C: r.int(-6, 6) }; }

    add('t-fn-eval', function (r) {
    var A = r.pick([1, 2, 3, -1, -2]), B = r.nz(-6, 6), C = r.int(-9, 9), k = r.pick([-4, -3, -2, -1, -2, 2, 3]);
    var v = function (a, b, c) { return a * k * k + b * k + c; };
    return {
      prompt: 'Let $f(x)=' + poly([A, B, C]) + '$. Find $f(' + k + ')$.',
      answer: $(String(v(A, B, C))),
      wrong: [$(String(-A * k * k + B * k + C)), $(String(v(A, -B, C))), $(String(A * A * k * k + B * k + C)),
              $(String(2 * A * k + B * k + C)), $(String(v(A, B, -C)))]
    };
  });

  add('t-fn-solve', function (r) {
    var m = r.pick([2, 3, 4, 5, -2, -3, -4]), b = r.nz(-9, 9), c = r.int(-12, 12);
    need(c !== b && c !== -b);
    return {
      prompt: 'Let $f(x)=' + lin(m, b) + '$. Solve $f(x)=' + c + '$.',
      answer: $('x=' + T(c - b, m)),
      wrong: [$('x=' + (m * c + b)), $('x=' + T(c + b, m)), $('x=' + T(b - c, m)), $('x=' + (c - b) * m), $('x=' + T(m, c - b))]
    };
  });

  add('t-fn-aph', function (r) {
    var q = quad(r), A = q.A, B = q.B, C = q.C;
    need(B !== 1);
    return {
      prompt: 'Let $f(x)=' + poly([A, B, C]) + '$. Find and simplify $f(a+h)$.',
      answer: $(sum([[A, 'a^{2}'], [2 * A, 'ah'], [A, 'h^{2}'], [B, 'a'], [B, 'h'], [C, '']])),
      wrong: [$(sum([[A, 'a^{2}'], [A, 'h^{2}'], [B, 'a'], [B, 'h'], [C, '']])),
              $(sum([[A, 'a^{2}'], [B, 'a'], [C, ''], [1, 'h']])),
              $(sum([[A, 'a^{2}'], [2 * A, 'ah'], [A, 'h^{2}'], [B, 'a'], [1, 'h'], [C, '']])),
              $(sum([[A, 'a^{2}'], [2, 'ah'], [1, 'h^{2}'], [B, 'a'], [B, 'h'], [C, '']])),
              $(sum([[A, 'a^{2}'], [A, 'h^{2}'], [B, 'a'], [B, 'h'], [2 * C, '']]))]
    };
  });

  add('t-fn-diff', function (r) {
    var q = quad(r), A = q.A, B = q.B, C = q.C;
    need(!(A === 2 && B === 1));
    return {
      prompt: 'Let $f(x)=' + poly([A, B, C]) + '$. Find and simplify $f(a+h)-f(a)$.',
      answer: $(sum([[2 * A, 'ah'], [A, 'h^{2}'], [B, 'h']])),
      wrong: [$(sum([[A, 'h^{2}'], [B, 'h']])),
              $(sum([[2 * A, 'a^{2}'], [2 * A, 'ah'], [A, 'h^{2}'], [2 * B, 'a'], [B, 'h'], [2 * C, '']])),
              $(sum([[2 * A, 'ah'], [A, 'h^{2}']])),
              $(sum([[A, 'ah'], [A, 'h^{2}'], [B, 'h']])),
              $(sum([[2 * A, 'ah'], [A, 'h^{2}'], [B, 'h'], [2 * C, '']]))]
    };
  });

    add('t-on-graph', function (r) {
    var A = r.pick([1, 2, -1]), B = r.int(-4, 4), C = r.int(-6, 6), k = r.nz(-3, 3);
    var f = function (x) { return A * x * x + B * x + C; }, y = f(k);
    return {
      prompt: 'Which point is on the graph of $y=' + poly([A, B, C]) + '$?',
      answer: P2(k, y),
      wrong: [P2(y, k), P2(k, f(-k)), P2(k, -A * k * k + B * k + C), P2(k, A * k * k - B * k + C), P2(k, y + 1), P2(-k, y)]
    };
  });

  var TK = [['x', 'y=x'], ['x^{2}', 'y=x^2'], ['x^{3}', 'y=x^3'], ['\\sqrt{x}', 'y=sqrt(x)'], ['\\dfrac{1}{x}', 'y=1/x'], ['|x|', 'y=abs(x)']];
  add('t-tk-match', function (r) {
    var i = r.int(0, TK.length - 1);
    return {
      prompt: 'Which equation matches the graph? [[plot ' + TK[i][1] + '; x=-4..4; y=-4..4; w=220]]',
      answer: $('y=' + TK[i][0]),
      wrong: TK.filter(function (t, j) { return j !== i; }).map(function (t) { return $('y=' + t[0]); })
    };
  });

  function twoPieces(r) {
    var a = r.int(-5, -2), b = r.int(a + 1, 0), c = r.int(b + 1, 3), d = r.int(c + 1, 5);
    var y = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
    need(y[0] !== y[1] && y[2] !== y[3]);
    var e = [r.int(0, 1) === 1, r.int(0, 1) === 1, r.int(0, 1) === 1, r.int(0, 1) === 1];
    need(!(e[0] && e[1] && e[2] && e[3]) && (e[0] || e[1] || e[2] || e[3]));
    function rng(p, q, ep, eq) { return p < q ? [p, ep, q, eq] : [q, eq, p, ep]; }
    var r1 = rng(y[0], y[1], e[0], e[1]), r2 = rng(y[2], y[3], e[2], e[3]);
    need(r1[2] < r2[0] || r2[2] < r1[0]);
    var rs = r1[0] < r2[0] ? [r1, r2] : [r2, r1];
    var X = [a, b, c, d], dots = [], opens = [];
    X.forEach(function (x, i) { (e[i] ? dots : opens).push('(' + x + ',' + y[i] + ')'); });
    var plot = '[[plot seg(' + a + ',' + y[0] + ')(' + b + ',' + y[1] + '); seg(' + c + ',' + y[2] + ')(' + d + ',' + y[3] + ')' +
      (dots.length ? '; dot' + dots.join('') : '') + (opens.length ? '; open' + opens.join('') : '') + '; x=-5..5; y=-5..5; w=240]]';
    return { X: X, e: e, rs: rs, plot: plot };
  }
  function domU(X, e) { return U(iv(X[0], e[0], X[1], e[1]), iv(X[2], e[2], X[3], e[3])); }
  function rngU(rs, flip) { return U(iv(rs[0][0], flip(rs[0][1]), rs[0][2], flip(rs[0][3])), iv(rs[1][0], flip(rs[1][1]), rs[1][2], flip(rs[1][3]))); }
  var same = function (v) { return v; }, not = function (v) { return !v; }, yes = function () { return true; }, no = function () { return false; };

  add('t-dr-domain', function (r) {
    var g = twoPieces(r), X = g.X, e = g.e;
    return {
      prompt: 'The graph of $f$ is shown. What is the domain of $f$? ' + g.plot,
      answer: domU(X, e),
      wrong: [domU(X, e.map(not)), $(iv(X[0], e[0], X[3], e[3])), rngU(g.rs, same), domU(X, [true, true, true, true]),
              domU(X, [false, false, false, false])]
    };
  });

  add('t-dr-range', function (r) {
    var g = twoPieces(r), rs = g.rs;
    return {
      prompt: 'The graph of $f$ is shown. What is the range of $f$? ' + g.plot,
      answer: rngU(rs, same),
      wrong: [rngU(rs, not), $(iv(rs[0][0], rs[0][1], rs[1][2], rs[1][3])), domU(g.X, g.e), rngU(rs, yes), rngU(rs, no)]
    };
  });

  add('t-dr-interval', function (r) {
    var a = r.int(-6, 3), b = r.int(a + 2, 8), form = r.int(0, 3), q, ans, w;
    if (form === 0) {
      q = a + '<x\\le ' + b; ans = $(iv(a, false, b, true));
      w = [$(iv(a, true, b, false)), $(iv(a, true, b, true)), $(iv(a, false, b, false)), $(iv(null, false, b, true))];
    } else if (form === 1) {
      q = 'x\\ge ' + a; ans = $(iv(a, true, null));
      w = [$(iv(a, false, null)), $(iv(null, false, a, true)), $(iv(null, false, a, false)), $('[' + a + ',\\,\\infty]')];
    } else if (form === 2) {
      q = 'x<' + b; ans = $(iv(null, false, b, false));
      w = [$(iv(null, false, b, true)), $(iv(b, false, null)), $(iv(b, true, null)), $('(\\infty,\\,' + b + ')')];
    } else {
      q = 'x<' + a + '\\ \\text{or}\\ x\\ge ' + b; ans = U(iv(null, false, a, false), iv(b, true, null));
      w = [$(iv(a, false, b, true)), $(iv(a, true, b, false)), U(iv(null, false, a, true), iv(b, false, null)),
           $(iv(null, false, a, false) + '\\cap ' + iv(b, true, null))];
    }
    return { prompt: 'Write $' + q + '$ in interval notation.', answer: ans, wrong: w };
  });

    function allBut(list) {                  // all reals except the (sorted, distinct) numbers in list
    var s = [], prev = null;
    list.forEach(function (v) { s.push(iv(prev, false, v, false)); prev = v; });
    s.push(iv(prev, false, null)); return U.apply(null, s);
  }
  function srt(a) { return a.slice().sort(function (x, y) { return x - y; }); }

  add('t-dom-rat', function (r) {
    var p = r.int(-6, 6), q = r.int(-6, 6), k = r.int(-6, 6);
    need(p !== q && p !== -q && k !== -p && k !== -q);
    need(!(p + q === -1 && p * q === -20));
    var lo = Math.min(p, q), hi = Math.max(p, q);
    return {
      prompt: 'Find the domain of $g(x)=\\dfrac{' + lin(1, k) + '}{' + poly([1, -(p + q), p * q]) + '}$.',
      answer: allBut([lo, hi]),
      wrong: [allBut(srt([-p, -q])), $(iv(lo, false, hi, false)), allBut([-k]), $('(-\\infty,\\,\\infty)'),
              U(iv(null, false, lo, false), iv(hi, false, null))]
    };
  });

  function sqrtDom(r, strict) {
    var m = r.pick([1, 2, 3, 4, -1, -2, -3]), b = r.nz(-9, 9), x0 = T(-b, m), xs = T(b, m), up = m > 0, c = !strict;
    function side(v, u, cl) { return $(u ? iv(v, cl, null) : iv(null, false, v, cl)); }
    return { m: m, b: b, ans: side(x0, up, c), wrong: [side(x0, !up, c), side(x0, up, !c), side(xs, up, c), side(xs, !up, c)], x0: x0 };
  }
  add('t-dom-sqrt', function (r) {
    var s = sqrtDom(r, false);
    return {
      prompt: 'Find the domain of $f(x)=\\sqrt{' + lin(s.m, s.b) + '}$.',
      answer: s.ans, wrong: s.wrong.concat([allBut([s.x0])])
    };
  });

  add('t-dom-sqrt-den', function (r) {
    var s = sqrtDom(r, true), c = r.int(1, 9);
    return {
      prompt: 'Find the domain of $f(x)=\\dfrac{' + c + '}{\\sqrt{' + lin(s.m, s.b) + '}}$.',
      answer: s.ans, wrong: s.wrong.concat([allBut([s.x0])])
    };
  });

  add('t-dom-both', function (r) {
    var p = r.int(-4, 4), q = p + r.int(1, 5), s = r.pick([p, p - r.int(1, 4)]);
    need(!(p === -2 && q === 3 && s === -2));
    var at = s === p;                      // denominator also zero at the start of the root
    return {
      prompt: 'Find the domain of $f(x)=\\dfrac{\\sqrt{' + lin(1, -p) + '}}{' + poly([1, -(q + s), q * s]) + '}$.',
      answer: U(iv(p, !at, q, false), iv(q, false, null)),
      wrong: [U(iv(p, at, q, false), iv(q, false, null)), $(iv(p, true, null)), allBut([s, q]),
              allBut([q]), U(iv(p, !at, q, true), iv(q, true, null))]
    };
  });

  add('t-dom-sqrt-quad', function (r) {
    var p = r.int(-5, 4), q = r.int(p + 1, 6), out = r.int(0, 1) === 1;
    need(p !== -q);
    var inner = out ? poly([1, -(p + q), p * q]) : poly([-1, p + q, -p * q]);
    var outside = U(iv(null, false, p, true), iv(q, true, null)), between = $(iv(p, true, q, true));
    return {
      prompt: 'Find the domain of $f(x)=\\sqrt{' + inner + '}$.',
      answer: out ? outside : between,
      wrong: [out ? between : outside, out ? U(iv(null, false, p, false), iv(q, false, null)) : $(iv(p, false, q, false)),
              out ? U(iv(null, false, -q, true), iv(-p, true, null)) : $(iv(-q, true, -p, true)), $(iv(q, true, null)), allBut([p, q])]
    };
  });

    add('t-arc-formula', function (r) {
    var A = r.nz(-3, 3), B = r.int(-5, 5), C = r.int(-6, 6), x1 = r.int(-3, 2), x2 = x1 + r.int(2, 4);
    var f = function (x) { return A * x * x + B * x + C; }, d = f(x2) - f(x1);
    need(d !== 0 && x1 + x2 !== 0);
    return {
      prompt: 'Find the average rate of change of $f(x)=' + poly([A, B, C]) + '$ on $[' + x1 + ',\\,' + x2 + ']$.',
      answer: $(T(d, x2 - x1)),
      wrong: [$(String(d)), $(T(x2 - x1, d)), $(T(d, x2 + x1)), $(T(-d, x2 - x1)), $(T(f(x2) + f(x1), x2 - x1))]
    };
  });

  add('t-arc-table', function (r) {
    var x0 = r.int(-3, 0), xs = [x0, x0 + 1, x0 + 2, x0 + 4, x0 + 6], fs = xs.map(function () { return r.int(-8, 9); });
    var i = r.int(0, 2), j = r.int(i + 1, 4), d = fs[j] - fs[i], dx = xs[j] - xs[i];
    need(d !== 0 && dx > 1 && xs[i] + xs[j] !== 0);
    return {
      prompt: 'Use the table to find the average rate of change of $f$ from $x=' + xs[i] + '$ to $x=' + xs[j] + '$.' + table(xs, [['f(x)', fs]]),
      answer: $(T(d, dx)),
      wrong: [$(T(dx, d)), $(String(d)), $(T(-d, dx)), $(T(fs[j] + fs[i], dx)), $(T(d, xs[i] + xs[j]))]
    };
  });

  add('t-dq-quad', function (r) {
    var A = r.pick([1, 2, 3, -1, -2]), B = r.int(-5, 5), C = r.int(-5, 5), k = r.pick([1, 2, 3, -1, -2]);
    need(!(A === 3 && B === -1 && k === 1) && 2 * A * k + B !== 0);
    var m = 2 * A * k + B;
    return {
      prompt: 'Let $f(x)=' + poly([A, B, C]) + '$. Find and simplify the average rate of change of $f$ on $[' + k + ',\\,' + k + '+h]$.',
      answer: $(sum([[A, 'h'], [m, '']])),
      wrong: [$(sum([[A, 'h^{2}'], [m, 'h']])), $(sum([[A, 'h'], [2 * A * k, '']])), $(sum([[A, 'h'], [B, '']])),
              $(String(m)), $(sum([[A, 'h'], [A * k + B, '']]))]
    };
  });

  add('t-dq-gen', function (r) {
    var A = r.pick([1, 2, 3, 4, -1, -2, -3]), B = r.nz(-6, 6), C = r.int(-6, 6);
    return {
      prompt: 'Let $f(x)=' + poly([A, B, C]) + '$. Find and simplify $\\dfrac{f(x+h)-f(x)}{h}$.',
      answer: $(sum([[2 * A, 'x'], [A, 'h'], [B, '']])),
      wrong: [$(sum([[2 * A, 'x'], [B, '']])), $(sum([[2 * A, 'x'], [A, 'h']])), $(sum([[A, 'x'], [A, 'h'], [B, '']])),
              $(sum([[2 * A, 'xh'], [A, 'h^{2}'], [B, 'h']])), $(sum([[2 * A, 'x'], [A, 'h'], [B + C, '']]))]
    };
  });

  add('t-dq-recip', function (r) {
    var c = r.int(1, 6), k = r.int(2, 4);
    function fr(neg, top, bot) { return $((neg ? '-' : '') + '\\dfrac{' + top + '}{' + bot + '}'); }
    var kk = k + '(' + k + '+h)';
    return {
      prompt: 'Let $f(x)=\\dfrac{' + c + '}{x}$. Find and simplify the average rate of change of $f$ on $[' + k + ',\\,' + k + '+h]$.',
      answer: fr(true, c, kk),
      wrong: [fr(false, c, kk), fr(true, c, k * k), fr(true, (c === 1 ? '' : c) + 'h', kk), fr(true, c, k + '+h'), fr(false, c, 'h')]
    };
  });

    function fg(r) {
    var m = r.pick([2, 3, 4, -2, -3]), b = r.nz(-6, 6), a = r.pick([1, 1, 2, -1]), c = r.nz(-6, 6);
    need(!(m === 2 && b === -1 && a === 1 && c === 3));
    return { m: m, b: b, a: a, c: c, F: lin(m, b), G: poly([a, 0, c]),
             f: function (x) { return m * x + b; }, g: function (x) { return a * x * x + c; } };
  }
  add('t-comp-num', function (r) {
    var o = fg(r), k = r.pick([-3, -2, -1, 1, 2, 3]), fFirst = r.int(0, 1) === 1;
    var ans = fFirst ? o.f(o.g(k)) : o.g(o.f(k)), other = fFirst ? o.g(o.f(k)) : o.f(o.g(k));
    return {
      prompt: 'Let $f(x)=' + o.F + '$ and $g(x)=' + o.G + '$. Find $' + (fFirst ? 'f\\big(g(' : 'g\\big(f(') + k + ')\\big)$.',
      answer: $(String(ans)),
      wrong: [$(String(other)), $(String(o.f(k) * o.g(k))), $(String(o.f(k) + o.g(k))), $(String(fFirst ? o.g(k) : o.f(k))),
              $(String(fFirst ? o.f(-o.a * k * k + o.c) : o.a * o.f(k) + o.c))]
    };
  });

  add('t-comp-form', function (r) {
    var o = fg(r), m = o.m, b = o.b, a = o.a, c = o.c, gf = r.int(0, 1) === 1;
    var GF = poly([a * m * m, 2 * a * m * b, a * b * b + c]), FG = poly([m * a, 0, m * c + b]), prod = poly([m * a, b * a, m * c, b * c]);
    var ans = gf ? GF : FG;
    var wrong = gf ? [poly([a * m * m, 0, a * b * b + c]), FG, prod, poly([a * m * m, a * m * b, a * b * b + c]), poly([a * m, 0, a * b + c])]
                   : [poly([m * a, 0, c + b]), GF, prod, poly([a, 0, m * c + b]), poly([m * a, 0, m * c - b])];
    return {
      prompt: 'Let $f(x)=' + o.F + '$ and $g(x)=' + o.G + '$. Find $' + (gf ? 'g\\big(f(x)\\big)' : 'f\\big(g(x)\\big)') + '$. Simplify.',
      answer: $(ans), wrong: wrong.map($)
    };
  });

  add('t-comp-table', function (r) {
    var xs = [1, 2, 3, 4, 5], fs = xs.map(function () { return r.int(-3, 9); }), gs = xs.map(function () { return r.int(1, 5); });
    var a = r.int(1, 5), ga = gs[a - 1], fa = fs[a - 1], ans = fs[ga - 1];
    need(ga !== a);
    var w = [fa, ga, fa + ga, fa * ga, gs[ga - 1]];
    if (fa >= 1 && fa <= 5) w.push(gs[fa - 1]);
    return {
      prompt: 'Use the table to find $f\\big(g(' + a + ')\\big)$.' + table(xs, [['f(x)', fs], ['g(x)', gs]]),
      answer: $(String(ans)),
      wrong: w.map(function (v) { return $(String(v)); })
    };
  });

  add('t-decomp', function (r) {
    var m = r.int(2, 5), b = r.nz(-7, 7), kind = r.int(0, 2), n = r.int(3, 5), c = r.int(2, 9);
    var inner = lin(m, b), F, H, Fm, Fb;
    if (kind === 0) { F = '\\sqrt{x}'; H = '\\sqrt{' + inner + '}'; Fm = m + '\\sqrt{x}'; Fb = '\\sqrt{' + lin(1, b) + '}'; }
    else if (kind === 1) { F = 'x^{' + n + '}'; H = '(' + inner + ')^{' + n + '}'; Fm = m + 'x^{' + n + '}'; Fb = '(' + lin(1, b) + ')^{' + n + '}'; }
    else { F = '\\dfrac{' + c + '}{x}'; H = '\\dfrac{' + c + '}{' + inner + '}'; Fm = '\\dfrac{' + c + '}{' + m + 'x}'; Fb = '\\dfrac{' + c + '}{' + lin(1, b) + '}'; }
    function ch(f, g) { return $('f(x)=' + f + ',\\ \\ g(x)=' + g); }
    return {
      prompt: 'Write $h(x)=' + H + '$ as $h(x)=f\\big(g(x)\\big)$. Which choice works?',
      answer: ch(F, inner),
      wrong: [ch(inner, F), ch(F, m + 'x'), ch(Fb, inner), ch(Fm, lin(1, b)), ch(F, lin(m, -b))]
    };
  });

    function fOf(a, inside, d) { return cf(a) + 'f(' + inside + ')' + plusk(d); }
  add('t-tr-point', function (r) {
    var p = r.nz(-5, 5), q = r.nz(-5, 5), a = r.pick([1, -1, 2, -2, 3, -3]), b = r.pick([1, 1, -1, 2, -2, 3]), c = r.int(-4, 4), d = r.int(-5, 5);
    need((p - c) % b === 0 && !(a === 1 && b === 1 && c === 0) && !(a === 1 && d === 0));
    need(!(b === 2 && c === -2 && a === 1 && d === 3) && !(b === -1 && c === 0 && a === -3 && d === 1));
    var x = (p - c) / b, y = a * q + d;
    var w = [P2(b * p + c, y), P2(x, a * (q + d)), P2(x, a * q - d), P2(y, x), P2(x, q + d)];
    if ((p + c) % b === 0) w.push(P2((p + c) / b, y));
    return {
      prompt: 'The point $(' + p + ',\\,' + q + ')$ is on the graph of $y=f(x)$. Which point must be on the graph of $y=' + fOf(a, lin(b, c), d) + '$?',
      answer: P2(x, y), wrong: w
    };
  });

  var TF = [
    function (u) { return '(' + u + ')^{2}'; }, function (u) { return '\\sqrt{' + u + '}'; },
    function (u) { return '|' + u + '|'; }, function (u) { return '(' + u + ')^{3}'; }];
  var TF0 = ['x^{2}', '\\sqrt{x}', '|x|', 'x^{3}'];
  function units(n) { return Math.abs(n) + (Math.abs(n) === 1 ? ' unit' : ' units'); }

  add('t-tr-shift', function (r) {
    var i = r.int(0, 3), h = r.nz(-5, 5), k = r.nz(-5, 5);
    need(Math.abs(h) !== Math.abs(k));
    function d(hh, kk) { return (hh > 0 ? 'right ' : 'left ') + Math.abs(hh) + ', ' + (kk > 0 ? 'up ' : 'down ') + Math.abs(kk); }
    return {
      prompt: 'Compared to $y=' + TF0[i] + '$, how is the graph of $y=' + TF[i](lin(1, -h)) + plusk(k) + '$ shifted?',
      answer: d(h, k),
      wrong: [d(-h, k), d(-h, -k), d(h, -k), d(k, h), d(-k, -h)]
    };
  });

  add('t-tr-eq', function (r) {
    var i = r.int(0, 3), h = r.nz(-5, 5), k = r.nz(-5, 5), a = r.pick([-1, -1, 2, -2, 3]);
    need(Math.abs(h) !== Math.abs(k));
    var F = TF[i];
    var stretch = a === -1 ? 'reflected over the $x$-axis' : a > 0 ? 'stretched vertically by a factor of ' + a
                : 'stretched vertically by a factor of ' + (-a) + ' and reflected over the $x$-axis';
    var desc = 'shifted ' + (h > 0 ? 'right ' : 'left ') + units(h) + ', ' + stretch + ', and then shifted ' + (k > 0 ? 'up ' : 'down ') + units(k);
    function y(s) { return $('y=' + s); }
    return {
      prompt: 'The graph of $y=' + TF0[i] + '$ is ' + desc + '. Which is its equation?',
      answer: y(cf(a) + F(lin(1, -h)) + plusk(k)),
      wrong: [y(cf(a) + F(lin(1, h)) + plusk(k)), y(cf(a) + F(lin(1, -h)) + plusk(-k)), y(cf(a) + '\\big(' + F(lin(1, -h)) + plusk(k) + '\\big)'),
              y(F(lin(a, -h)) + plusk(k)), y(cf(a) + F(lin(1, k)) + plusk(h))]
    };
  });

  add('t-tr-asym', function (r) {
    var a = r.pick([1, 2, 3, -1, -2]), h = r.nz(-6, 6), k = r.nz(-6, 6);
    need(Math.abs(h) !== Math.abs(k));
    function A(x, y) { return $('x=' + x + ',\\ \\ y=' + y); }
    return {
      prompt: 'What are the vertical and horizontal asymptotes of $y=' + (a < 0 ? '-' : '') + '\\dfrac{' + Math.abs(a) + '}{' + lin(1, -h) + '}' + plusk(k) + '$?',
      answer: A(h, k),
      wrong: [A(-h, k), A(h, -k), A(k, h), A(-h, -k), A(h, 0), A(0, k)]
    };
  });

    function over(num, m) { return m > 0 ? '\\dfrac{' + num + '}{' + m + '}' : '-\\dfrac{' + num + '}{' + (-m) + '}'; }
  add('t-inv-lin', function (r) {
    var m = r.pick([2, 3, 4, 5, -2, -3, -4]), b = r.nz(-9, 9);
    return {
      prompt: 'Find $f^{-1}(x)$ for $f(x)=' + lin(m, b) + '$.',
      answer: $(over(lin(1, -b), m)),
      wrong: [$(over(lin(1, b), m)), $(over('x', m) + plusk(-b)), $('\\dfrac{1}{' + lin(m, b) + '}'), $(over(lin(1, -b), -m)), $(lin(m, -b))]
    };
  });

  add('t-inv-cbrt', function (r) {
    var a = r.int(2, 5), b = r.nz(-7, 7), form = r.int(0, 1);
    need(!(form === 0 && a === 2 && b === -5));
    var q = function (s) { return '\\dfrac{' + s + '}{' + a + '}'; }, num = lin(1, -b), bad = lin(1, b);
    var cube = function (s) { return '\\left(' + s + '\\right)^{3}'; }, cr = function (s) { return '\\sqrt[3]{' + s + '}'; };
    if (form === 0) return {
      prompt: 'Find $f^{-1}(x)$ for $f(x)=' + a + '\\sqrt[3]{x}' + plusk(b) + '$.',
      answer: $(cube(q(num))),
      wrong: [$(cube(q(bad))), $('\\dfrac{(' + num + ')^{3}}{' + a + '}'), $(cube(q('x')) + plusk(-b)), $(cr(q(num))), $('\\dfrac{1}{' + a + '\\sqrt[3]{x}' + plusk(b) + '}')]
    };
    return {
      prompt: 'Find $f^{-1}(x)$ for $f(x)=' + a + 'x^{3}' + plusk(b) + '$.',
      answer: $(cr(q(num))),
      wrong: [$(cr(q(bad))), $('\\dfrac{' + cr(num) + '}{' + a + '}'), $(cr(q('x')) + plusk(-b)), $(cube(q(num))), $('\\dfrac{1}{' + a + 'x^{3}' + plusk(b) + '}')]
    };
  });

  add('t-inv-rat', function (r) {
    var a = r.int(1, 5), b = r.nz(-6, 6), c = r.nz(-5, 5);
    need(a !== c && a * c + b !== 0 && !(a === 2 && b === 1 && c === 4));
    function q(t, s) { return $('\\dfrac{' + t + '}{' + s + '}'); }
    return {
      prompt: 'Find $f^{-1}(x)$ for $f(x)=\\dfrac{' + lin(a, b) + '}{' + lin(1, -c) + '}$.',
      answer: q(lin(c, b), lin(1, -a)),
      wrong: [q(lin(1, -c), lin(a, b)), q(lin(c, -b), lin(1, -a)), q(lin(c, b), lin(1, a)), q(lin(a, b), lin(1, -c)), q(lin(b, c), lin(1, -a))]
    };
  });

  add('t-inv-table', function (r) {
    var xs = [1, 2, 3, 4, 5], pool = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9], fs = [];
    while (fs.length < 5) { var v = r.pick(pool); if (fs.indexOf(v) < 0) fs.push(v); }
    var k = r.int(1, 5), y = fs[k - 1];
    need(y >= 1 && y <= 5 && y !== k);
    var others = xs.filter(function (x) { return x !== k && x !== fs[y - 1]; });
    return {
      prompt: 'Use the table to find $f^{-1}(' + y + ')$.' + table(xs, [['f(x)', fs]]),
      answer: $(String(k)),
      wrong: [$(String(fs[y - 1])), $('\\tfrac{1}{' + y + '}'), $(fs[y - 1] === 0 ? '-' + y : T(1, fs[y - 1])), $(String(r.pick(others))), $(String(-y))]
    };
  });
})(window.Review);

