document.addEventListener('DOMContentLoaded', () => {
    // Radar chart (sem alterações aqui)
    let valores = {
        "Aromas": 0, "Acidez": 0, "Amargor": 0, "Docura": 0,
        "Corpo": 0, "Retrogosto": 0, "Nota de Sabores": 0, "Nota Geral": 0
    };

    const containers = document.querySelectorAll('.d-flex[data-valor-preenchido]');
    if (containers.length > 0) {
        containers.forEach(container => {
            const valorDB = parseInt(container.getAttribute('data-valor-preenchido'));
            container.querySelectorAll('.nota-btn').forEach(btn => {
                const btnValor = parseInt(btn.getAttribute('data-valor'));
                if (btnValor <= valorDB) btn.classList.add('active');
            });
            const caracteristica = container.querySelector('.nota-btn').getAttribute('data-caracteristica');
            valores[caracteristica] = valorDB;
        });
    }

    const ctx = document.getElementById('graficoRadar');
    if (ctx) {
        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: Object.keys(valores),
                datasets: [{
                    label: 'Notas',
                    data: Object.values(valores),
                    fill: true,
                    backgroundColor: '#9E6849',
                    borderColor: '#9E6849',
                    pointBackgroundColor: '#9E6849',
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    r: { beginAtZero: true, min: 0, max: 10, ticks: { stepSize: 2, display: false } }
                }
            }
        });
    }

    // Favoritar
    document.querySelectorAll(".like-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
            const img = btn.querySelector("img");
            const receitaId = btn.dataset.id;

            try {
                const resposta = await fetch(`/receita/favoritar/${receitaId}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "same-origin"
                });


                const data = await resposta.json();

                if (resposta.ok) {
                    img.setAttribute("src", data.favoritado
                        ? "/imagens/icones/favoritado.png"
                        : "/imagens/icones/favoritar.png"
                    );
                    console.log(data.mensagem);
                } else {
                    console.error("Erro:", data.erro || resposta.statusText);
                }
            } catch (err) {
                console.error("Erro no fetch:", err);
            }
        });
    });

    
    // --- Seção de Estrelas ---
    const estrelas = document.querySelectorAll(".estrela");
    const receitaId = document.querySelector(".like-btn").dataset.id;

    // Função para atualizar as imagens das estrelas visualmente
    function atualizarEstrelas(nota) {
        estrelas.forEach((estrela, index) => {
            const img = estrela.querySelector('img');
            const src = (index < Math.round(nota))
                ? "../../public/imagens/icones/estrelaGold.png"
                : "../../public/imagens/icones/estrelaGray.png";
            img.setAttribute("src", src);
        });
    }

    // Clique para enviar a nota e atualizar visualmente
    estrelas.forEach(estrela => {
        estrela.addEventListener('click', () => {
            const nota = parseInt(estrela.dataset.valor);

            // Atualiza as estrelas imediatamente para dar feedback ao usuário
            atualizarEstrelas(nota);

            fetch(`/receita/avaliar/${receitaId}`, { 
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nota })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.erro) {
                        alert(data.erro);
                        return;
                    }

                    // Opcional: atualiza as estrelas com a média real do servidor
                    // Se você quiser mostrar a média da comunidade após a sua avaliação.
                    // atualizarEstrelas(data.media);
                    // console.log(`Média atual: ${data.media}/5`);
                })
                .catch(err => console.error("Erro na avaliação:", err));
        });
    });
});
