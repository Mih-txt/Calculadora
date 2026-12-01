
// 1) Operações: cada uma é uma arrow function
const operacoes = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => a / b
};

// Símbolos bonitos para mostrar na tela
const simbolos = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// 2) CLOSURE: criarCalculadora guarda o estado "escondido" (variáveis privadas).
// Só as funções devolvidas no final conseguem mexer nele.
function criarCalculadora() {
    let atual = "0";          // número que está sendo digitado (string)
    let anterior = null;      // primeiro número da conta
    let operador = null;      // "+", "-", "*" ou "/"
    let novoNumero = true;    // o próximo dígito começa um número novo?
    let expressao = "";       // texto pequeno em cima do visor
    let erro = false;

    // Devolve uma "foto" do estado para a tela desenhar
    const estado = () => ({ visor: atual, expressao: expressao, erro: erro });

    const zerar = () => {
        atual = "0";
        anterior = null;
        operador = null;
        novoNumero = true;
        expressao = "";
        erro = false;
    };

    const falhar = (mensagem) => {
        zerar();
        atual = mensagem;
        erro = true;
    };

    // Se estava com erro, a próxima ação começa do zero
    const garantirSemErro = () => {
        if (erro) {
            zerar();
        }
    };

    // Faz a conta anterior (operador) atual. Devolve null se dividir por zero
    const calcularParcial = () => {
        const n2 = Number(atual);

        if (operador === "/" && n2 === 0) {
            return null;
        }

        const resultado = operacoes[operador](anterior, n2);
        // Evita 0.30000000000000004 (0.1 + 0.2)
        return Number(resultado.toPrecision(12));
    };

    const digitar = (digito) => {
        garantirSemErro();

        if (novoNumero) {
            if (operador === null) {
                expressao = ""; // começou uma conta nova depois do "="
            }
            atual = digito;
            novoNumero = false;
        } else if (atual === "0") {
            atual = digito;
        } else if (atual.length < 12) {
            atual += digito;
        }
        return estado();
    };

    const ponto = () => {
        garantirSemErro();

        if (novoNumero) {
            if (operador === null) {
                expressao = "";
            }
            atual = "0.";
            novoNumero = false;
        } else if (!atual.includes(".")) {
            atual += ".";
        }
        return estado();
    };

    const apagar = () => {
        garantirSemErro();

        if (!novoNumero) {
            atual = atual.slice(0, -1);
            if (atual === "" || atual === "-") {
                atual = "0";
            }
        }
        return estado();
    };

    const inverter = () => {
        garantirSemErro();

        if (atual !== "0") {
            atual = atual.startsWith("-") ? atual.slice(1) : "-" + atual;
        }
        return estado();
    };

    const escolherOperador = (simbolo) => {
        garantirSemErro();

        if (operador !== null && !novoNumero) {
            // Ex.: 2 + 3 + ... -> calcula 2 + 3 antes de continuar
            const parcial = calcularParcial();
            if (parcial === null) {
                falhar("Erro: ÷ 0");
                return estado();
            }
            anterior = parcial;
            atual = String(parcial);
        } else if (operador === null) {
            anterior = Number(atual);
        }
        // (se o usuário só trocou o operador, aproveitamos o "anterior")

        operador = simbolo;
        novoNumero = true;
        expressao = `${anterior} ${simbolos[simbolo]}`;
        return estado();
    };

    const igual = () => {
        garantirSemErro();

        if (operador === null || novoNumero) {
            return estado();
        }

        const n2 = Number(atual);
        const resultado = calcularParcial();

        if (resultado === null) {
            falhar("Erro: ÷ 0");
            return estado();
        }

        expressao = `${anterior} ${simbolos[operador]} ${n2} =`;
        atual = String(resultado);
        anterior = null;
        operador = null;
        novoNumero = true;
        return estado();
    };

    const limpar = () => {
        zerar();
        return estado();
    };

    // Só estas funções ficam "públicas"
    return { digitar, ponto, apagar, inverter, escolherOperador, igual, limpar };
}

// ===== PARTE DA TELA (DOM) =====

const calculadora = criarCalculadora();
const visor = document.getElementById("visor");
const expressao = document.getElementById("expressao");
const botoes = document.querySelectorAll(".tecla");

// Troca o ponto por vírgula só na hora de mostrar (padrão brasileiro)
const formatar = (texto) => texto.replace(/\./g, ",");

const desenhar = (estado) => {
    visor.textContent = formatar(estado.visor);
    expressao.textContent = formatar(estado.expressao);

    if (estado.erro) {
        visor.classList.add("erro");
    } else {
        visor.classList.remove("erro");
    }

    // Diminui a fonte quando o número é grande
    if (estado.visor.length > 9) {
        visor.classList.add("pequeno");
    } else {
        visor.classList.remove("pequeno");
    }
};

// Decide o que fazer de acordo com a ação do botão
const executar = (acao, valor) => {
    switch (acao) {
        case "digito":
            desenhar(calculadora.digitar(valor));
            break;
        case "ponto":
            desenhar(calculadora.ponto());
            break;
        case "operador":
            desenhar(calculadora.escolherOperador(valor));
            break;
        case "igual":
            desenhar(calculadora.igual());
            break;
        case "apagar":
            desenhar(calculadora.apagar());
            break;
        case "inverter":
            desenhar(calculadora.inverter());
            break;
        case "limpar":
            desenhar(calculadora.limpar());
            break;
    }
};

// Clique nos botões
botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
        executar(botao.dataset.acao, botao.dataset.valor);
    });
});

// Teclado do computador
document.addEventListener("keydown", (event) => {
    const tecla = event.key;

    if (tecla >= "0" && tecla <= "9" && tecla.length === 1) {
        executar("digito", tecla);
    } else if (tecla === "." || tecla === ",") {
        executar("ponto");
    } else if (tecla === "+" || tecla === "-" || tecla === "*" || tecla === "/") {
        executar("operador", tecla);
    } else if (tecla === "Enter" || tecla === "=") {
        executar("igual");
    } else if (tecla === "Backspace") {
        executar("apagar");
    } else if (tecla === "Escape") {
        executar("limpar");
    } else {
        return; // outras teclas: não faz nada
    }

    event.preventDefault();
});