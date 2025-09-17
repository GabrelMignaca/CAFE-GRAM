// Importa o módulo MySQL
const mysql = require("mysql2");

// Cria a conexão com o banco de dados
const conexao = mysql.createConnection({

host: "localhost", // Host do banco
user: "root", // Usuário (ajuste se necessário)
password: "", // Senha (ajuste se necessário)
database: "diarios_cafe" // Nome do banco de dados

});
// Tenta conectar ao banco
conexao.connect((erro) => {
if (erro) {

// Exibe erro caso a conexão falhe
console.error("Erro ao conectar no MySQL:", erro.message);
return;
}

// Conexão realizada com sucesso
console.log("Conectado ao banco de dados MySQL!");

});
// Exporta a conexão para usar em outros arquivos
module.exports = conexao;