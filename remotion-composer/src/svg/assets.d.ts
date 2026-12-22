// Remotion's bundler turns an imported audio file into a URL string.
declare module "*.mp3" {
  const url: string;
  export default url;
}
