const API_URL = 'http://127.0.0.1:5500/index.html';

// DOM elemek az utolsó HTML alapján
const form = document.getElementById('hiba-form');
const helyszinInput = document.getElementById('helyszin');
const kategoriaInput = document.getElementById('kategoria');
const leirasInput = document.getElementById('leiras');
const kuldesGomb = document.getElementById('elkuld-bttn');

const uzenetDoboz = document.getElementById('uzenet-doboz');
const listaElem = document.getElementById('hibajegy-lista');
const szamlaloElem = document.getElementById('jegy-szamlalo');
const szuroGombok = document.querySelectorAll('.szuro-btn');

let hibajegyek = [];
let aktualisSzuro = 'OSSZES';

// --- Segédfüggvények ---

function escapeHTML(szoveg) {
    const div = document.createElement('div');
    div.textContent = szoveg ?? '';
    return div.innerHTML;
}

function megjelenitUzenet(szoveg, tipus = 'hiba') {
    if (!uzenetDoboz) return;
    uzenetDoboz.textContent = szoveg;
    uzenetDoboz.className = `uzenet-doboz ${tipus}`;
    uzenetDoboz.hidden = false;
}

function elrejtUzenet() {
    if (!uzenetDoboz) return;
    uzenetDoboz.hidden = true;
    uzenetDoboz.textContent = '';
}

async function hibaSzovegKiolvasasa(response, alapertelmezett) {
    try {
        const adat = await response.json();
        if (adat && adat.message) {
            return adat.message;
        }
    } catch (_) {
        // Nem JSON válasz esetén marad az alapértelmezett szöveg
    }
    return `${alapertelmezett} (HTTP ${response.status})`;
}

function kovetkezoAllapot(allapot) {
    if (allapot === 'UJ') {
        return { ertek: 'FOLYAMATBAN', felirat: 'Folyamatba állítás' };
    }
    if (allapot === 'FOLYAMATBAN') {
        return { ertek: 'MEGOLDVA', felirat: 'Megoldva' };
    }
    // MEGOLDVA állapotnál nincs továbbléptető gomb
    return null;
}

// --- Lista kirajzolása ---

function renderLista() {
    const szurtJegyek = hibajegyek.filter(jegy => {
        if (aktualisSzuro === 'OSSZES') return true;
        return jegy.allapot === aktualisSzuro;
    });

    szamlaloElem.textContent = `(${szurtJegyek.length})`;

    if (szurtJegyek.length === 0) {
        listaElem.innerHTML = '<p class="ures-uzenet">Nincs megjeleníthető hibajegy.</p>';
        return;
    }

    listaElem.innerHTML = szurtJegyek.map(jegy => {
        const kovetkezo = kovetkezoAllapot(jegy.allapot);
        const allapotOsztaly = (jegy.allapot || '').toLowerCase();

        return `
            <div class="hibajegy-kartya allapot-${allapotOsztaly}">
                <div class="kartya-fejlec">
                    <div class="kartya-cim">
                        <span class="jegy-id">#${escapeHTML(String(jegy.id))}</span>
                        <span class="helyszin-cimke">${escapeHTML(jegy.helyszin)}</span>
                        <span class="kategoria-jelveny">${escapeHTML(jegy.kategoria)}</span>
                    </div>
                    <span class="allapot-jelveny ${allapotOsztaly}">${escapeHTML(jegy.allapot)}</span>
                </div>

                <p class="kartya-leiras">${escapeHTML(jegy.leiras)}</p>

                ${kovetkezo ? `
                    <div class="kartya-gombok">
                        <button
                            type="button"
                            class="lepteto-btn"
                            data-id="${jegy.id}"
                            data-kovetkezo="${kovetkezo.ertek}">
                            ${kovetkezo.felirat}
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// --- 1. GET /api/hibajegyek (Betöltés induláskor) ---

async function hibajegyekLekerese() {
    try {
        const response = await fetch(API_URL, {
            method: 'GET'
        });

        if (!response.ok) {
            const hiba = await hibaSzovegKiolvasasa(response, 'Nem sikerült lekérni a hibajegyeket.');
            megjelenitUzenet(hiba, 'hiba');
            return;
        }

        hibajegyek = await response.json();
        elrejtUzenet();
        renderLista();
    } catch (_) {
        megjelenitUzenet('A szerver nem érhető el. Ellenőrizd, hogy fut-e a backend!', 'hiba');
    }
}

// --- 2. POST /api/hibajegyek (Új hibajegy létrehozása) ---

async function ujHibajegyKuldese(event) {
    event.preventDefault();

    const keresTorzs = {
        helyszin: helyszinInput.value,
        kategoria: kategoriaInput.value,
        leiras: leirasInput.value
    };

    kuldesGomb.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(keresTorzs)
        });

        if (!response.ok) {
            // Hiba esetén az űrlap tartalma és a lista változatlan marad
            const hiba = await hibaSzovegKiolvasasa(response, 'A hibajegy mentése sikertelen.');
            megjelenitUzenet(hiba, 'hiba');
            return;
        }

        const ujJegy = await response.json();
        hibajegyek.push(ujJegy);
        renderLista();

        form.reset();
        megjelenitUzenet(`A #${ujJegy.id} hibajegy sikeresen rögzítve.`, 'siker');
    } catch (_) {
        // Leállt szerver esetén is megmaradnak a beírt adatok
        megjelenitUzenet('A szerver nem érhető el, a hibajegy nem lett elmentve.', 'hiba');
    } finally {
        kuldesGomb.disabled = false;
    }
}

// --- 3. PATCH /api/hibajegyek/{id}/allapot (Állapot léptetése) ---

async function allapotLeptetese(id, celAllapot, gomb) {
    gomb.disabled = true;

    try {
        const response = await fetch(`${API_URL}/${id}/allapot`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ allapot: celAllapot })
        });

        if (!response.ok) {
            const hiba = await hibaSzovegKiolvasasa(response, 'Az állapotváltás sikertelen.');
            megjelenitUzenet(hiba, 'hiba');
            gomb.disabled = false;
            return;
        }

        const modositottJegy = await response.json();
        hibajegyek = hibajegyek.map(jegy => (jegy.id === id ? modositottJegy : jegy));
        elrejtUzenet();
        renderLista();
    } catch (_) {
        megjelenitUzenet('A szerver nem érhető el, az állapot nem módosult.', 'hiba');
        gomb.disabled = false;
    }
}

// --- Eseménykezelők ---

form.addEventListener('submit', ujHibajegyKuldese);

listaElem.addEventListener('click', (event) => {
    const gomb = event.target.closest('.lepteto-btn');
    if (!gomb) return;

    const id = Number(gomb.dataset.id);
    const celAllapot = gomb.dataset.kovetkezo;
    allapotLeptetese(id, celAllapot, gomb);
});

szuroGombok.forEach(gomb => {
    gomb.addEventListener('click', () => {
        szuroGombok.forEach(g => g.classList.remove('aktiv'));
        gomb.classList.add('aktiv');
        aktualisSzuro = gomb.dataset.szuro;
        renderLista();
    });
});

// Induláskor az adatok betöltése a backendről
hibajegyekLekerese();