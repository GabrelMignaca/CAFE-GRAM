// Importa o módulo Express
const express = require("express");

// Importa o middleware para upload de arquivos
const fileUpload = require("express-fileupload");

// Importa o mecanismo de template Handlebars
const { engine } = require("express-handlebars");

// Módulo para lidar com caminhos de arquivos
const path = require("path");

// Inicializa o aplicativo Express
const app = express();

// Conecta ao banco de dados MySQL
const db = require("./config/db");

// Middleware para ler dados enviados por formulário
app.use(express.urlencoded({ extended: true }));

// Middleware para ler dados JSON
app.use(express.json());

// Middleware para habilitar
// Configura o Handlebars como mecanismo de template
app.engine("handlebars", engine({
defaultLayout: "main", // Usa views/layouts/main.handlebars como layout padrão
}));

app.use(fileUpload());

// Define o Handlebars como o mecanismo de visualização
app.set("view engine", "handlebars");

// Define o caminho da pasta onde estão as views
app.set("views", path.join(__dirname, "views"));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/imagens', express.static(path.join(__dirname, 'public/imagens')));

// Importa as rotas (modularizadas)
const receitaRoutes = require("./rotas/receita"); // CRUD de receitas
const mainRoutes = require("./rotas/main"); // Página inicial

// Usa as rotas (todas começam com "/")
app.use("/", mainRoutes); // Usa as rotas principais (página inicial, dashboard/logado.)
app.use("/receita", receitaRoutes); // rotas de receitas

// Inicia o servidor na porta 8080
const PORT = 8080;
app.listen(PORT, () => {
console.log(`Servidor rodando em http://localhost:${PORT}`);
});