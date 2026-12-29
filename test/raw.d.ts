// Vite の ?raw で読んだファイルの中身
declare module '*?raw' {
  const content: string;
  export default content;
}
