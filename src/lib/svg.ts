/** A drawing as a CSS background picture, `width` by `height` units. `body` is what goes in the <svg>. */
export const svgPicture = (width: number, height: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`)}")`;
