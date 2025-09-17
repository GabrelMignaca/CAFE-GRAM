const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Rota para a página de detalhes de uma receita específica
// Agora a rota tem um parâmetro dinâmico chamado ':id'
router.get('/:id', (req, res) => {
    const receitaId = req.params.id;

    const sql = "SELECT * FROM receita WHERE id_receita = ?";

    db.query(sql, [receitaId], (err, resultado) => {
        if (err) {
            console.error("Erro ao buscar a receita:", err);
            return res.status(500).send("Erro ao buscar a receita.");
        }

        if (resultado.length === 0) {
            return res.status(404).send("Receita não encontrada.");
        }

        const receita = resultado[0];

        // Crie um array de características para o Handlebars
        const caracteristicas = [
            { nome: 'Aromas', valor: receita.aromas },
            { nome: 'Acidez', valor: receita.acidez },
            { nome: 'Amargor', valor: receita.amargor },
            { nome: 'Docura', valor: receita.docura },
            { nome: 'Corpo', valor: receita.corpo },
            { nome: 'Retrogosto', valor: receita.retrogosto },
            { nome: 'Nota de Sabores', valor: receita.nota_sabores },
            { nome: 'Nota Geral', valor: receita.nota_geral }
        ];

        // Renderize a página e passe os dados
        res.render('receita/detalhes', { 
            receita: receita,
            caracteristicas: caracteristicas 
        });
    });
});

// Rota favoritar / Desfavoritar
router.post("/favoritar/:id", (req, res) => {
    // console.log("Acessou favoritar")
    const receitaId = req.params.id;
    const id_usuario = 1; // futuramente: req.session.usuarioId;

    if (!id_usuario) {
        return res.status(401).json({ erro: "Usuário não está logado." });
    }

    if (!receitaId) {
        return res.status(400).json({ erro: "ID da receita não fornecido." });
    }

    // Verifica se já existe no banco
    const checkSql = "SELECT * FROM favorito WHERE id_usuario = ? AND id_receita = ?";
    db.query(checkSql, [id_usuario, receitaId], (erro, resultados) => {
        if (erro) {
            console.error("Erro ao verificar favorito:", erro);
            return res.status(500).json({ erro: "Erro ao verificar favorito." });
        }

        if (resultados.length > 0) {
            // Já existe → remove
            const deleteSql = "DELETE FROM favorito WHERE id_usuario = ? AND id_receita = ?";
            db.query(deleteSql, [id_usuario, receitaId], (erro) => {
                if (erro) {
                    console.error("Erro ao desfavoritar:", erro);
                    return res.status(500).json({ erro: "Erro ao desfavoritar." });
                }
                return res.status(200).json({ mensagem: "Receita desfavoritada com sucesso!", favoritado: false });
            });
        } else {
            // Não existe → insere
            const insertSql = "INSERT INTO favorito (id_usuario, id_receita) VALUES (?, ?)";
            db.query(insertSql, [id_usuario, receitaId], (erro) => {
                if (erro) {
                    console.error("Erro ao favoritar:", erro);
                    return res.status(500).json({ erro: "Erro ao favoritar." });
                }
                return res.status(200).json({ mensagem: "Receita favoritada com sucesso!", favoritado: true });
            });
        }
    });
});


router.post("/avaliar/:id", (req, res) => {
    // console.log("Acessou avaliar")
    const receitaId = req.params.id;
    const { nota } = req.body;
    const id_usuario = 1; // futuramente req.session.usuarioId;

    if (!nota || nota < 1 || nota > 5) {
        return res.status(400).json({ erro: "Nota inválida. Deve ser entre 1 e 5." });
    }

    const sqlSelect = "SELECT avaliacao, qtd_avaliacoes FROM receita WHERE id_receita = ?";
    db.query(sqlSelect, [receitaId], (erro, resultados) => {
        if (erro) {
            console.error("Erro ao buscar avaliação:", erro);
            return res.status(500).json({ erro: "Erro ao buscar avaliação." });
        }

        if (resultados.length === 0) {
            return res.status(404).json({ erro: "Receita não encontrada." });
        }

        let mediaAtual = resultados[0].avaliacao || 0;
        let qtdAtual = resultados[0].qtd_avaliacoes || 0;

        // Nova média
        const novaQtd = qtdAtual + 1;
        const novaMedia = ((mediaAtual * qtdAtual) + nota) / novaQtd;

        const sqlUpdate = "UPDATE receita SET avaliacao = ?, qtd_avaliacoes = ? WHERE id_receita = ?";
        db.query(sqlUpdate, [novaMedia, novaQtd, receitaId], (erro) => {
            if (erro) {
                console.error("Erro ao atualizar avaliação:", erro);
                return res.status(500).json({ erro: "Erro ao atualizar avaliação." });
            }
            res.status(200).json({ mensagem: "Avaliação registrada!", media: novaMedia.toFixed(1) });
        });
    });
});



module.exports = router;