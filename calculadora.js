
const operacoes = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => a / b
};

const simbolos = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function criarCalculadora() {
    let atual = "0";          
    let anterior = null;  
    let operador = null;      
    let novoNumero = true;    
    let expressao = "";      
    let erro = false;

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

    const garantirSemErro = () => {
        if (erro) {
            zerar();
        }
    };

    const calcularParcial = () => {
        const n2 = Number(atual);

        if (operador === "/" && n2 === 0) {
            return null;
        }

        const resultado = operacoes[operador](anterior, n2);
        return Number(resultado.toPrecision(12));
    };

    const digitar = (digito) => {
        garantirSemErro();

        if (novoNumero) {
            if (operador === null) {
                expressao = "";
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

    return { digitar, ponto, apagar, inverter, escolherOperador, igual, limpar };
}

const calculadora = criarCalculadora();
const visor = document.getElementById("visor");
const expressao = document.getElementById("expressao");
const botoes = document.querySelectorAll(".tecla");

const formatar = (texto) => texto.replace(/\./g, ",");

const desenhar = (estado) => {
    visor.textContent = formatar(estado.visor);
    expressao.textContent = formatar(estado.expressao);

    if (estado.erro) {
        visor.classList.add("erro");
    } else {
        visor.classList.remove("erro");
    }

    if (estado.visor.length > 9) {
        visor.classList.add("pequeno");
    } else {
        visor.classList.remove("pequeno");
    }
};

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

botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
        executar(botao.dataset.acao, botao.dataset.valor);
    });
});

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
        return;
    }

    event.preventDefault();
});