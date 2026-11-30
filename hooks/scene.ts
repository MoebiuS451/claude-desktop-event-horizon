// Still picture shown without the shader (Reduce Motion, an app without shaders, a
// refused shader): the black hole seen nearly edge-on, drawn by hand in vector.
// It follows the app's mode: in light mode it turns to its negative, and its
// ground turns white. The shader reads that ground (a corner of this picture) to
// know which mode the app shows, since it has no other way to learn it.
export const HOLE_STILL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<style>
.ground { fill: #000 }
@media (prefers-color-scheme: light) { .ground { fill: #fff } .art { filter: invert(1) } }
</style>
<defs>
<radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0.3" stop-color="#c98a3a" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="disk" x1="0" x2="1"><stop offset="0" stop-color="#5a3510" stop-opacity="0"/><stop offset="0.25" stop-color="#d9a55a"/><stop offset="0.5" stop-color="#fff2d6"/><stop offset="0.75" stop-color="#d9a55a"/><stop offset="1" stop-color="#5a3510" stop-opacity="0"/></linearGradient>
<filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="fine" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.5"/></filter>
</defs>
<rect class="ground" x="-800" y="-450" width="3200" height="1800"/>
<g class="art">
<rect x="-800" y="-450" width="3200" height="1800" fill="#000"/>
<circle cx="800" cy="450" r="330" fill="url(#halo)"/>
<path d="M590 450 A210 210 0 0 1 1010 450" fill="none" stroke="#f3d9a8" stroke-width="34" filter="url(#soft)" opacity="0.85"/>
<path d="M640 450 A160 175 0 0 0 960 450" fill="none" stroke="#e7c07e" stroke-width="16" filter="url(#soft)" opacity="0.7"/>
<ellipse cx="800" cy="452" rx="560" ry="42" fill="url(#disk)" filter="url(#soft)" opacity="0.9"/>
<circle cx="800" cy="450" r="128" fill="#000"/>
<circle cx="800" cy="450" r="132" fill="none" stroke="#fff4dc" stroke-width="2" filter="url(#fine)" opacity="0.8"/>
<ellipse cx="800" cy="456" rx="420" ry="16" fill="url(#disk)" filter="url(#fine)"/>
</g>
</svg>`
