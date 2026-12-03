// All dimensions are in centimeters. Area is the gross outline before cutouts.
export function surfacePlan({ shape, length, depth, left = depth, right = depth }) {
  const hasLeft = shape === 'l' || shape === 'u';
  const hasRight = shape === 'u';
  const leftEnd = hasLeft ? Math.max(depth, left) : depth;
  const rightEnd = hasRight ? Math.max(depth, right) : depth;
  const points = [[0, 0], [length, 0], [length, rightEnd]];
  if (hasRight) points.push([length - depth, rightEnd], [length - depth, depth]);
  if (hasLeft) points.push([depth, depth], [depth, leftEnd]);
  points.push([0, leftEnd]);
  const area = (length * depth + depth * (leftEnd + rightEnd - 2 * depth)) / 10000;
  return { points, area, width: length, height: Math.max(leftEnd, rightEnd) };
}

export function cutoutMarkers({ cutSink, cutHob, length, depth }) {
  return [
    ...(cutSink ? [{ type: 'sink', x: length * (cutHob ? 0.28 : 0.5), y: depth / 2 }] : []),
    ...(cutHob ? [{ type: 'hob', x: length * (cutSink ? 0.72 : 0.5), y: depth / 2 }] : []),
  ].map((item) => ({ ...item, width: Math.min(length * 0.29, 49), height: Math.min(depth * 0.55, 38) }));
}
