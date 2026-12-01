// Configuração do Allure 3 (Projeto Extra – Relatório Allure no CI).
// O nome mostra o ambiente da execução (TEST_ENV), para não confundir normal e with-bugs.
import process from 'node:process';
import { defineConfig } from 'allure';

export default defineConfig({
  name: `Toolshop Automation AI – ${process.env.TEST_ENV ?? 'normal'}`,
  output: './allure-report',
});
