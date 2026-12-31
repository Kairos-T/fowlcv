export const fontGroups = [
  ['Sans serif', ['Inter','DM Sans','Roboto','Open Sans','Lato','Montserrat','Source Sans 3','Nunito Sans','Work Sans','IBM Plex Sans','Manrope','Outfit','Arial','Verdana']],
  ['Serif', ['Merriweather','Lora','Libre Baskerville','Source Serif 4','Playfair Display','Georgia','Times New Roman']],
  ['Monospace', ['IBM Plex Mono','Roboto Mono','Courier New']],
];
export const fontFamilies = fontGroups.flatMap(([,families])=>families);
