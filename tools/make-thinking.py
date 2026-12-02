# Builds web-version/thinking.html from web-version/index.html: the live web version
# with a test panel for "Claude at work" (the streams a turn feeds the hole, the tool
# call flash, the answer as a fall back or a wave). The turn is simulated in
# JavaScript the way hooks/hole-shader.ts runs it in its `work` buffer.
# Run after tools/make-web.ps1:  python tools/make-thinking.py
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'web-version' / 'index.html').read_text(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent


def rep(old, new):
    global src
    n = src.count(old)
    if n != 1:
        sys.exit(f'anchor found {n} times: {old[:70]!r}')
    src = src.replace(old, new)


rep('<title>Desktop Event Horizon</title>', '<title>Desktop Event Horizon: Claude at work</title>')
rep('uniform vec4 press[4];', 'uniform vec4 press[10];')
rep('uniform vec4 composer;', 'uniform vec4 composer;\nuniform float knock, ansAge, wave, surge;')
rep('for (int j = 0; j < 4; j++) {\n    vec4 st = texelFetch(streamsT', 'for (int j = 0; j < 10; j++) {\n    vec4 st = texelFetch(streamsT')
rep('* (1.0 - smoothstep(6.0, 7.5, age)) * flag(2.0);', '* (1.0 - smoothstep(6.0, 7.5, age)) * (j < 4 ? flag(2.0) : 1.0);')
rep('for (int i = 0; i < 4; i++) { if (i == slot) pr = press[i]; }', 'for (int i = 0; i < 10; i++) { if (i == slot) pr = press[i]; }')
rep('  vec4 next = vec4(0);\n  if (pr.w > 0.5 && flag(2.0) > 0.5) {',
    '  vec4 next = vec4(0);\n  if (pr.w > 1.5) { next = vec4(pr.x, pr.y, time - pr.z, 1.0); }\n  else if (pr.w > 0.5 && flag(2.0) > 0.5) {')
rep('  vec3 rd = rayOf(q0 + warp, c);\n  Pl P = plane(c.ro, c.D, rd);\n  float b = P.b,',
    """  if (wave > 0.5 && ansAge < 3.0) {
    Pl P0 = plane(c.ro, c.D, rayOf(q0, c));
    vec2 gq = vec2(dFdx(P0.b), dFdy(P0.b));
    float R = BC + 0.4 + ansAge * 4.0;
    float env = exp(-((P0.b - R) * (P0.b - R)) / 1.96) * (1.0 - smoothstep(1.0, 2.6, ansAge)) * 0.5;
    float db = 0.9 * sin((P0.b - R) * 2.6) * env;
    warp += gq * (db * dFdx(q0).x / max(dot(gq, gq), 1e-6));
  }
  vec3 rd = rayOf(q0 + warp, c);
  Pl P = plane(c.ro, c.D, rd);
  float b = P.b,""")
rep('  vec3 col = a0.rgb + a1.rgb * T0 + a2.rgb * T1;\n  float gl = glow;',
    '  vec3 col = (a0.rgb + a1.rgb * T0 + a2.rgb * T1) * (1.0 + 0.8 * surge + 0.15 * knock);\n  float gl = glow;')
rep('  col += tint(1.2) * (ring * 1.4 * T * gl * power());',
    '  col += mix(tint(1.2), vec3(0.85, 0.93, 1.0), min(knock + surge, 1.0) * 0.6) * (ring * 1.4 * T * gl * power() * (1.0 + 3.0 * knock + 2.0 * surge));')
rep('const streams = target(4, 1, gl.RGBA32F, gl.NEAREST)', 'const streams = target(10, 1, gl.RGBA32F, gl.NEAREST)')
rep("const presses = () => (Q.get('clicks') || '').split(';').filter(Boolean).map(s => s.split(',').map(parseFloat))",
    'const presses = () => window.PRESS || []')
rep("    const pv = new Float32Array(16)\n    presses().slice(0, 4).forEach((k, i) => { pv[i*4] = k[0]; pv[i*4+1] = H - k[1]; pv[i*4+2] = k[2]; pv[i*4+3] = 1 })",
    "    const pv = new Float32Array(40)\n    presses().slice(0, 10).forEach((k, i) => { if (k) { pv[i*4] = k[0]; pv[i*4+1] = k[3] > 1.5 ? k[1] : H - k[1]; pv[i*4+2] = k[2]; pv[i*4+3] = k[3] } })\n    for (const [k, d] of Object.entries(window.EXTRA || {})) gl.uniform1f(u(k), d)")

i0 = src.index('// Pointer hover slows time round it')
i1 = src.index('</script>', i0)
src = src[:i0] + (here / 'thinking-tail.js').read_text(encoding='utf-8') + src[i1:]
rep('<pre id="r"></pre>', '<pre id="r"></pre>\n' + (here / 'thinking-panel.html').read_text(encoding='utf-8'))
rep('<a id="cap" href="https://github.com/MoebiuS451/claude-desktop-event-horizon">Desktop Event Horizon · a Claude Code mod · MIT</a>', '')
(root / 'web-version' / 'thinking.html').write_text(src, encoding='utf-8', newline='\n')
print('web-version/thinking.html', len(src))
