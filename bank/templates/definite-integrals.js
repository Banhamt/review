/* © 2026 Tim Banham. All rights reserved. */
(function (R) {
  'use strict';
  var add = R.add, need = R.need, N = R.N, xp = R.xp, poly = R.poly;

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function T(n, d) {
    d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }
  function $(s) { return '$' + s + '$'; }
  function dec(v) { return (+v.toFixed(3)).toString(); }
  function kk(k) { return k === 1 ? '' : String(k); }
  function I(a, b, f) { return '\\displaystyle\\int_{' + a + '}^{' + b + '}' + f + '\\,dx'; }

  add('t-ftc-poly', function (r) {
    var A = 3 * r.nz(-1, 2), B = 2 * r.int(-3, 3), C = r.int(-4, 5), a = r.int(-1, 1), b = a + r.int(1, 3);
    var F = function (x) { return A / 3 * x * x * x + B / 2 * x * x + C * x; };
    var f = function (x) { return A * x * x + B * x + C; };
    var G = function (x) { return A * x * x * x + B * x * x + C * x; };   // raised the power but didn't divide
    var ans = F(b) - F(a);
    need(B !== 0 || C !== 0);
    need(a !== 0 && ans !== 0);
    return {
      prompt: 'Use the Fundamental Theorem of Calculus to find $' + I(a, b, '\\left(' + poly([A, B, C]) + '\\right)') + '$.',
      answer: $(N(ans)),
      wrong: [$(N(F(b))),                                  // forgot to subtract the bottom limit
              $(N(F(a) - F(b))),                           // subtracted in the wrong order
              $(N(F(b) + F(a))),
              $(N(f(b) - f(a))),                           // plugged the limits into the integrand
              $(N(G(b) - G(a)))]
    };
  });

  add('t-ftc-area', function (r) {
    var n = r.pick([1, 2, 3]), b = r.int(2, 4), k = r.int(1, 6);
    need((k * Math.pow(b, n + 1)) % (n + 1) === 0);
    var ans = k * Math.pow(b, n + 1) / (n + 1);
    var fx = (k === 1 ? '' : k) + xp(n);
    return {
      prompt: 'Find the exact area under $y=' + fx + '$ from $x=0$ to $x=' + b + '$.',
      answer: $(N(ans)),
      wrong: [$(N(k * Math.pow(b, n))),                    // just the height f(b)
              $(N(k * Math.pow(b, n + 1))),                // didn't divide by n+1
              $(T(k * Math.pow(b, n + 1), n)),             // divided by the old power
              $(N(k * n * Math.pow(b, n - 1))),            // used the derivative
              $(N(ans + k))]                               // subtracted F(1) instead of F(0)
    };
  });

  add('t-ftc-exp', function (r) {
    var k = r.int(1, 5), b = r.int(1, 3);
    var e = Math.E, eb = Math.pow(e, b);
    function ch(tex, v) { return '$' + tex + '\\approx ' + dec(v) + '$'; }
    var E = b === 1 ? 'e' : 'e^{' + b + '}';
    var pre = kk(k), wrapped = k === 1 ? E + '-1' : k + '(' + E + '-1)';
    return {
      prompt: 'Find $' + I(0, b, (k === 1 ? '' : k) + 'e^{x}') + '$. Give the exact answer.',
      answer: ch(wrapped, k * (eb - 1)),
      wrong: [ch(pre + E, k * eb),                         // forgot e^0 = 1
              ch(k === 1 ? E + '+1' : k + '(' + E + '+1)', k * (eb + 1)),
              ch(k === 1 ? '1-' + E : k + '(1-' + E + ')', k * (1 - eb)),
              ch(k === 1 ? E + '-' + b : k + '(' + E + '-' + b + ')', k * (eb - b))]
                .concat(b > 1 ? [ch(pre + (b === 2 ? 'e' : 'e^{' + (b - 1) + '}'), k * Math.pow(e, b - 1))] : [])
    };
  });

  add('t-ftc-recip', function (r) {
    var k = r.int(2, 6), b = r.int(3, 6);
    var L = Math.log(b);
    function ch(tex, v) { return '$' + tex + '\\approx ' + dec(v) + '$'; }
    return {
      prompt: 'Find $' + I(1, b, '\\dfrac{' + k + '}{x}') + '$. Give the exact answer.',
      answer: ch(k + '\\ln ' + b, k * L),
      wrong: [ch('\\tfrac{' + k + '}{' + b + '}-' + k, k / b - k),              // plugged into k/x
              ch(k + '\\ln ' + (b - 1), k * Math.log(b - 1)),                     // ln(b - 1)
              ch(k + '\\ln ' + b + '-' + k, k * L - k),                           // thought ln 1 = 1
              ch('\\ln ' + b, L),                                                 // dropped the k
              ch('\\ln ' + (k * b), Math.log(k * b))]
    };
  });

})(window.Review);

