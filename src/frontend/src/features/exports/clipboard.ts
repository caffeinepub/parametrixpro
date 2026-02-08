export async function copyDrawingToClipboard(): Promise<void> {
  const container = document.getElementById('cad-drawing-container');
  if (!container) {
    throw new Error('Drawing container not found. Please ensure the drawing panel is visible.');
  }

  const svgs = container.querySelectorAll('svg');
  if (svgs.length === 0) {
    throw new Error('No drawings available to copy. Please generate a model first.');
  }

  // Validate that SVGs have actual content
  let validSvgCount = 0;
  svgs.forEach(svg => {
    const paths = svg.querySelectorAll('path');
    if (paths.length > 0) {
      validSvgCount++;
    }
  });

  if (validSvgCount === 0) {
    throw new Error('Drawings are empty. Please ensure the model has valid geometry.');
  }

  // Create a combined SVG
  const combinedSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  combinedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  combinedSvg.setAttribute('width', '2000');
  combinedSvg.setAttribute('height', '2000');
  combinedSvg.setAttribute('viewBox', '0 0 2000 2000');

  let yOffset = 0;
  svgs.forEach((svg) => {
    // Only include SVGs with actual paths
    const modelLayer = svg.querySelector('[data-layer="model"]');
    if (!modelLayer || modelLayer.querySelectorAll('path').length === 0) return;

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(0, ${yOffset})`);
    
    // Clone defs if present (for dimension markers)
    const defs = svg.querySelector('defs');
    if (defs && !combinedSvg.querySelector('defs')) {
      const clonedDefs = defs.cloneNode(true) as Element;
      combinedSvg.appendChild(clonedDefs);
    }

    // Clone model layer
    const clonedModelLayer = modelLayer.cloneNode(true) as Element;
    // Strip presentation-only attributes that could hide content
    stripPresentationAttributes(clonedModelLayer);
    // Restore essential SVG attributes for full visibility
    clonedModelLayer.setAttribute('stroke', '#000000');
    clonedModelLayer.setAttribute('stroke-width', '1.5');
    clonedModelLayer.setAttribute('fill', 'none');
    clonedModelLayer.setAttribute('stroke-linecap', 'round');
    g.appendChild(clonedModelLayer);

    // Clone dimensions layer if present
    const dimensionsLayer = svg.querySelector('[data-layer="dimensions"]');
    if (dimensionsLayer) {
      const clonedDimensionsLayer = dimensionsLayer.cloneNode(true) as Element;
      // Strip presentation-only attributes
      stripPresentationAttributes(clonedDimensionsLayer);
      // Restore essential attributes
      clonedDimensionsLayer.setAttribute('stroke', '#666666');
      clonedDimensionsLayer.setAttribute('stroke-width', '1');
      clonedDimensionsLayer.setAttribute('fill', 'none');
      g.appendChild(clonedDimensionsLayer);
    }

    combinedSvg.appendChild(g);
    yOffset += 500;
  });

  // Serialize to string
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(combinedSvg);

  // Copy to clipboard
  try {
    await navigator.clipboard.writeText(svgString);
  } catch (err) {
    throw new Error('Failed to copy to clipboard. Please ensure clipboard permissions are granted.');
  }
}

/**
 * Strips presentation-only attributes (opacity, transform, animation classes/styles)
 * from an element and its descendants to ensure full geometry visibility in copied SVG.
 */
function stripPresentationAttributes(element: Element): void {
  // Remove animation-related inline styles and classes
  element.removeAttribute('style');
  element.removeAttribute('class');
  
  // Remove presentation attributes that could hide content
  element.removeAttribute('opacity');
  element.removeAttribute('transform');
  
  // Recursively strip from children
  Array.from(element.children).forEach(child => {
    stripPresentationAttributes(child);
  });
}
