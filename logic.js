let piles = [3, 3, 3]; // classical stones
let currentPlayer = 1; // Player 1 starts

// quantum branches
let state = [
    { bits: [1, 1, 1], prob: 1 }
];

/* ------------------ RENDER ------------------ */

function render() {
    const c = document.getElementById("piles");
    c.innerHTML = "";

    state.forEach(branch => {
        let div = document.createElement("div");
        div.className = "pile";

        div.innerHTML = `
      <div class="ket">|${branch.bits.join("")}⟩</div>
      <h3>Stones: ${piles.join(", ")}</h3>
      <h3>Prob: ${branch.prob.toFixed(2)}</h3>
    `;
        c.appendChild(div);
    });
}

/* ------------------ QUANTUM OPS ------------------ */

function hadamard(i) {
    let newState = [];
    state.forEach(b => {
        if (b.bits[i] === 1) {
            let b0 = [...b.bits]; b0[i] = 0;
            let b1 = [...b.bits]; b1[i] = 1;
            newState.push({ bits: b0, prob: b.prob / 2 });
            newState.push({ bits: b1, prob: b.prob / 2 });
        } else {
            newState.push(b);
        }
    });
    state = newState;
    normalize();
    switchPlayer();
    render();
}

function cnot(control, target) {
    let newState = [];

    state.forEach(b => {
        let newBits = [...b.bits];

        if (newBits[control] === 1) {
            newBits[target] = newBits[target] === 1 ? 0 : 1;
        }

        newState.push({
            bits: newBits,
            prob: b.prob
        });
    });

    state = newState;
    normalize();      // harmless but keeps consistency
    switchPlayer();   // quantum move consumes a turn
    render();
}


function measure() {
    let r = Math.random();
    let acc = 0;
    for (let b of state) {
        acc += b.prob;
        if (r <= acc) {
            state = [{ bits: b.bits, prob: 1 }];
            break;
        }
    }
    let b = state[0].bits;
    for (let i = 0; i < 3; i++) {
        if (b[i] == 0) {
            piles[i] = 0;
        }
    }
    switchPlayer();
    render();
}

/* ------------------ CLASSICAL MOVE ------------------ */

function removeStone(i) {
    let legal = false;
    for (let j = 0; j < state.length; j++) {
        if (state[j].bits[i] === 1 && piles[i] > 0) {
            legal = true;
            break;
        }
    }

    if (!legal) {
        document.getElementById("message").innerText =
            "Illegal move. You lose.";
        return;
    }

    // single classical move
    piles[i]--;

    // update bits if pile is emptied
    if (piles[i] === 0) {
        state.forEach(branch => branch.bits[i] = 0);
    }

    switchPlayer();
    if (piles.every(x => x === 0)) {
        document.getElementById("message").innerText =
            "No moves left. Game over.";
    }
    render();
}

/* ------------------ UTILS ------------------ */

function normalize() {
    let s = state.reduce((a, b) => a + b.prob, 0);
    state.forEach(b => b.prob /= s);
}
function switchPlayer() {
    currentPlayer = (currentPlayer === 1) ? 2 : 1;
    let text = "Player " + currentPlayer + "'s turn"
    document.getElementById("message").innerText = text;
}


render();