// Os picos: lugar, luz, cor da agua e como a onda quebra. A Barra segue as decisoes travadas; os outros tem onda propria.
// vista: quanto a camera do menu vira para a terra (radianos).
// sol: [altura, direcao] em graus; es: cor do sol; amb: ceu em cima, lado do sol, lado oposto, rebote do mar; cor e abs: agua; raso: recife claro.
const G = o => Object.assign({ expo: 1, cor: [1, 1, 1], abs: [1, 1, 1], raso: 0, labio: 1, fundo: 10, faixa: 1, rocha: 1, zfim: 24, vista: 0, praia: null }, o);
const PICOS = {
  barra: G({ nome: 'Barra da Tijuca', curto: 'Barra', lugar: 'Rio de Janeiro', hora: 'nascer do sol', onda: 'Praia aberta, para os dois lados, com tubo', arq: ['land.webp', 'land.b64.txt', 'sky.webp'], kb: 3300,
    sol: [12, -28], es: [13.3, 7.9, 3.35], amb: [[.62, .60, .66], [2.1, 1.30, .66], [.70, .66, .62], [.10, .17, .17]], br: [.80, .97, 1.24], pd: .5, H: [2.7, 4.3], c: 4.3, morre: .5,
    sec: { parede: { T: 1.6, vp: 4.1 }, tubo: { T: 13, vp: 4.6 }, rapida: { T: 3.4, vp: 7.2 }, gorda: { T: .2, vp: 3.1 } } }),
  saladita: G({ nome: 'La Saladita', curto: 'Saladita', lugar: 'Guerrero, México', hora: 'fim de tarde', onda: 'Esquerda longa e mansa, feita para o longboard', vista: 0.35, arq: ['saladita.webp', 'saladita.b64.txt', 'saladita-ceu.webp'], uv: [1.22626764e-05, -5.76913567e-05, 0.48625, 6.79693976e-05, 1.44473415e-05, 0.698461538], kb: 460,
    sol: [15, -35], es: [13.6, 9.6, 5.4], amb: [[.60, .66, .80], [1.75, 1.32, .86], [.70, .72, .74], [.10, .18, .17]], br: [.82, .95, 1.14], expo: .92, cor: [1.25, 1.12, .84], abs: [1, 1.05, 1.3], fundo: 420, faixa: 0, pd: 0, H: [1.6, 2.5], c: 3.6, morre: 1,
    praia: [[-1450, 237], [-1350, 204], [-1200, 132], [-1050, 39], [-900, -80], [-750, -173], [-600, -261], [-450, -320], [-300, -308], [-150, -162], [0, -80], [150, -34], [300, -20], [450, -79], [600, -87], [750, 49], [900, 129], [1050, 74], [1200, -1], [1350, -120], [1450, -151]],
    sec: { parede: { T: .9, vp: 3.7 }, rapida: { T: 1.5, vp: 5.0 }, gorda: { T: .15, vp: 2.8 } } }),
  pipeline: G({ nome: 'Pipeline', curto: 'Pipeline', lugar: 'Oahu, Havaí', hora: 'manhã', onda: 'Tubo sobre recife: Pipe para a esquerda, Backdoor para a direita', vista: 0.62, arq: ['pipeline.webp', 'pipeline.b64.txt', 'pipeline-ceu.webp'], uv: [-5.00789916e-05, -4.05531678e-05, 0.539333333, 4.06065551e-05, -5.01449194e-05, 0.355714286], kb: 600,
    sol: [34, -50], es: [15.4, 13.2, 10.2], amb: [[.60, .72, .98], [1.30, 1.24, 1.14], [.76, .84, 1.0], [.08, .20, .23]], br: [.88, .94, 1.0], expo: .70, cor: [.62, 1.12, 1.30], abs: [1.15, .80, .72], raso: .5, labio: 1.2, fundo: 330, faixa: 0, pd: .3, H: [3.3, 5.0], c: 4.6, morre: .5, zfim: 66, rocha: .5,
    praia: [[-1450, 26], [-1350, 45], [-1200, 53], [-1050, 12], [-900, -18], [-750, -42], [-600, -12], [-450, -13], [-300, -35], [-150, -42], [0, -78], [150, -126], [300, -152], [450, -213], [600, -226], [750, -242], [900, -275], [1050, -293], [1200, -301], [1350, -292], [1450, -264]], sec: { parede: { T: 3, vp: 4.6 }, tubo: { T: 14, vp: 5.0 }, rapida: { T: 5, vp: 7.4 } } }),
  teahupoo: G({ nome: "Teahupo'o", curto: "Teahupo'o", lugar: 'Taiti', hora: 'dia claro', onda: 'Esquerda pesada: o lábio grosso e tubo quase o tempo todo', vista: 0.5, arq: ['teahupoo.webp', 'teahupoo.b64.txt', 'teahupoo-ceu.webp'], uv: [5.67049213e-05, -1.62598745e-05, 0.540625, 1.9153454e-05, 6.6796032e-05, 0.876923077], kb: 560,
    sol: [38, -58], es: [15.8, 13.9, 11.0], amb: [[.58, .74, 1.02], [1.25, 1.24, 1.18], [.74, .86, 1.04], [.07, .21, .23]], br: [.89, .94, .99], expo: .68, cor: [.45, 1.22, 1.36], abs: [1.2, .66, .60], raso: 1, labio: 1.7, fundo: 1500, faixa: 0, pd: 0, H: [3.7, 5.5], c: 4.8, morre: .75, zfim: 30, rocha: 0,
    sec: { parede: { T: 3.4, vp: 4.7 }, tubo: { T: 13, vp: 5.0 }, rapida: { T: 5, vp: 7.0 } } })
};
// a ordem das secoes de cada onda: [tipo, segundos]
const SECOES = {
  barra(boa, rnd) { const n = 7 + Math.floor(boa * 2 + Math.random()), s = []; let t = 0, k0 = ''; for (let i = 0; i < n || t < 48; i++) { const q = Math.random(), k = i === 0 ? 'parede' : (k0 !== 'tubo' && (i === 2 || q < .28 + boa * .22)) ? 'tubo' : q < .58 || k0 === 'rapida' ? 'parede' : q < .86 ? 'rapida' : 'gorda', L = k === 'tubo' ? rnd(12, 16) : k === 'rapida' ? rnd(2, 5) : k === 'gorda' ? rnd(3, 6) : rnd(4, 8); k0 = k; s.push([k, L]); t += L; } return s; },
  saladita(boa, rnd) { const s = [['parede', rnd(8, 12)]]; let t = s[0][1]; while (t < 70 + boa * 25) { const q = Math.random(), k = q < .5 || s[s.length - 1][0] !== 'parede' ? 'parede' : q < .78 ? 'rapida' : 'gorda', L = k === 'parede' ? rnd(8, 14) : k === 'rapida' ? rnd(3, 5) : rnd(4, 7); s.push([k, L]); t += L; } return s; },
  pipeline(boa, rnd) { const s = [['parede', rnd(1.6, 2.4)], ['tubo', rnd(8, 11)]]; let t = s[0][1] + s[1][1]; while (t < 28 + boa * 8) { const k = s[s.length - 1][0] === 'tubo' ? (Math.random() < .7 ? 'parede' : 'rapida') : 'tubo', L = k === 'tubo' ? rnd(6, 9) : k === 'parede' ? rnd(3, 5) : rnd(2, 3); s.push([k, L]); t += L; } return s; },
  teahupoo(boa, rnd) { return [['parede', rnd(1.4, 2)], ['tubo', rnd(10, 14)], [Math.random() < .7 ? 'parede' : 'rapida', rnd(2.5, 4)], ['tubo', rnd(6, 9)], ['parede', rnd(3, 5)]]; }
};
// na bateria de 3 minutos a onda e mais curta, para caberem 4 ou 5; onde o pico tem tubo, sempre ha um inteiro
const SECOES_BAT = {
  barra(boa, rnd) { return [['parede', rnd(3, 4.5)], ['tubo', rnd(12, 13) + boa * 2], [Math.random() < .5 ? 'rapida' : 'parede', rnd(3, 4)], ['parede', rnd(3, 4) + boa * 7]]; },
  saladita(boa, rnd) { return [['parede', rnd(9, 11)], [Math.random() < .6 ? 'rapida' : 'gorda', rnd(3, 4)], ['parede', rnd(8, 9) + boa * 9], ['gorda', rnd(2, 3)]]; },
  pipeline(boa, rnd) { return [['parede', rnd(1.6, 2.4)], ['tubo', rnd(8, 10) + boa * 2], ['parede', rnd(3, 4)], ['tubo', rnd(5, 6) + boa * 3], ['parede', rnd(1.5, 2) + boa * 3]]; },
  teahupoo(boa, rnd) { return [['parede', rnd(1.4, 2)], ['tubo', rnd(9, 11) + boa * 2], [Math.random() < .7 ? 'parede' : 'rapida', rnd(2.5, 3.5)], ['tubo', rnd(5, 6) + boa * 3], ['parede', rnd(2, 3) + boa * 3]]; }
};
let PICO = PICOS.barra;
for (const k in PICOS) PICOS[k].id = k;
