// Storybook(Vite)에서 파일 내용을 문자열로 가져올 때 쓴다. 예: import css from "…/semantic.css?raw"
declare module "*?raw" {
  const content: string;
  export default content;
}
