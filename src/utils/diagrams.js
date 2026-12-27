import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'base',
  flowchart: { curve: 'basis', nodeSpacing: 48, rankSpacing: 72, padding: 18, wrappingWidth: 280 },
});

const mermaidBlock = /^```mermaid[^\n]*\n([\s\S]*?)^```/gm;

// Draws each mermaid block of a page at build time, so readers download no diagram code.
// Returns the SVGs by their source. A diagram with a mistake in it fails the build.
// Colours are in src/styles/markdown.css, under "Diagrams".
export async function renderDiagrams(markdown) {
  const diagrams = {};
  for (const [, block] of markdown.matchAll(mermaidBlock)) {
    const source = block.trim();
    const { svg, width } = await mermaid.render(`diagram-${Object.keys(diagrams).length + 1}`, source);
    diagrams[source] = svg.replace('style="', `style="--diagram-width:${Math.ceil(width)}px;`);
  }
  return diagrams;
}
