import { useState } from "react";

// Erro proposital do ESLint: hook chamado condicionalmente (react-hooks/rules-of-hooks).
export default function ErroEslint({ ativo }) {
  if (ativo) {
    const [valor] = useState(0);
    return valor;
  }
  return null;
}
