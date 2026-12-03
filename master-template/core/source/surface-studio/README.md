# Surface Studio

`model.mjs` provides the gross outline and square-meter area for rectangular, L and U surfaces. It accepts normalized centimeter dimensions, with each arm length measured from the outer edge. Cutout markers use proportional placement and are illustrative.

`scene.mjs` exposes a Three.js scene lifecycle, slab geometry with finishable edge profiles, and a cabinet-supported surface builder. The caller supplies its own materials, content, texture loading, controls, and accessibility fallback. Use the current template version of Three.js, dispose geometries replaced by updates, and call `dispose()` when the preview is removed. The external controls are intended to provide rotation and zoom without requiring pointer gestures.

SAMDAN connects these modules to a local library, planner, and quotation flow. The existing pavilion scene and website builder have independent entry points.
