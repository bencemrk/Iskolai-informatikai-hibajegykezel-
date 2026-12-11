const API_URL = 'http://localhost:8080';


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
let aktualisSzuro = 'osszes'; 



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


async function apiHivas(url, opciok, alapHibaSzoveg) {
    let response;
    try {
        response = await fetch(url, opciok);
    } catch (_) {
        throw new Error('A szerver nem érhető el. Ellenőrizd, hogy fut-e a backend!');
    }

    if (!response.ok) {
        let uzenet = `${alapHibaSzoveg} (HTTP ${response.status})`;
        try {
            const adat = await response.json();
            if (adat && adat.message) uzenet = adat.message;
        } catch (_) { /* nem JSON válasz */ }
        throw new Error(uzenet);
    }

    return response.json();
}

function kovetkezoAllapot(statusz) {
    if (statusz === 'UJ') return { ertek: 'FOLYAMATBAN', felirat: 'Folyamatba állítás' };
    if (statusz === 'FOLYAMATBAN') return { ertek: 'MEGOLDVA', felirat: 'Megoldva' };
    return null;
}

function illeszkedikASzurore(jegy) {
    switch (aktualisSzuro) {
        case 'nyitott': return jegy.statusz !== 'MEGOLDVA';
        case 'megoldva': return jegy.statusz === 'MEGOLDVA';
        default: return true;
    }
}



function renderLista() {
    const szurtJegyek = hibajegyek.filter(illeszkedikASzurore);
    szamlaloElem.textContent = `(${szurtJegyek.length})`;

    if (szurtJegyek.length === 0) {
        listaElem.innerHTML = '<p class="ures-uzenet">Nincs megjeleníthető hibajegy.</p>';
        return;
    }

    listaElem.innerHTML = szurtJegyek.map(jegy => {
        const kovetkezo = kovetkezoAllapot(jegy.statusz);
        const allapotOsztaly = (jegy.statusz || '').toLowerCase();

        return `
            <div class="hibajegy-kartya ${allapotOsztaly}">
                <div class="kartya-fejlec">
                    <div class="kartya-cim">
                        <span class="jegy-id">#${escapeHTML(String(jegy.id))}</span>
                        <span class="helyszin-cimke">${escapeHTML(jegy.location)}</span>
                        <span class="kategoria-jelveny">${escapeHTML(jegy.category)}</span>
                    </div>
                    <span class="allapot-jelveny ${allapotOsztaly}">${escapeHTML(jegy.statusz)}</span>
                </div>

                <p class="kartya-leiras">${escapeHTML(jegy.description)}</p>

                <div class="kartya-gombok">
                    ${kovetkezo ? `
                        <button type="button" class="akcio-btn allapot-btn lepteto-btn"
                                data-id="${jegy.id}" data-kovetkezo="${kovetkezo.ertek}">
                            ${kovetkezo.felirat}
                        </button>` : ''}
                    <button type="button" class="akcio-btn torles-btn" data-id="${jegy.id}">Törlés</button>
                </div>
            </div>
        `;
    }).join('');
}



async function hibajegyekLekerese() {
    try {
        hibajegyek = await apiHivas(`${API_URL}/allHiba`, { method: 'GET' },
            'Nem sikerült lekérni a hibajegyeket.');
        elrejtUzenet();
        renderLista();
    } catch (err) {
        megjelenitUzenet(err.message, 'hiba');
    }
}



async function ujHibajegyKuldese(event) {
    event.preventDefault();

    const keresTorzs = {
        location: helyszinInput.value.trim(),
        category: kategoriaInput.value.trim(),
        description: leirasInput.value.trim()
    };

    kuldesGomb.disabled = true;
    try {
        hibajegyek = await apiHivas(`${API_URL}/postHiba`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(keresTorzs)
        }, 'A hibajegy mentése sikertelen.');

        renderLista();
        form.reset();
        megjelenitUzenet('A hibajegy sikeresen rögzítve.', 'siker');
    } catch (err) {
        // Hibánál az űrlap tartalma megmarad
        megjelenitUzenet(err.message, 'hiba');
    } finally {
        kuldesGomb.disabled = false;
    }
}



async function allapotLeptetese(id, celAllapot, gomb) {
    gomb.disabled = true;
    try {
        const url = `${API_URL}/patchHiba?id=${encodeURIComponent(id)}&allapot=${encodeURIComponent(celAllapot)}`;
        const modositott = await apiHivas(url, { method: 'PATCH' }, 'Az állapotváltás sikertelen.');

        hibajegyek = hibajegyek.map(jegy => (jegy.id === id ? modositott : jegy));
        elrejtUzenet();
        renderLista();
    } catch (err) {
        megjelenitUzenet(err.message, 'hiba');
        gomb.disabled = false;
    }
}



async function hibajegyTorlese(id, gomb) {
    if (!confirm(`Biztosan törlöd a #${id} hibajegyet?`)) return;

    gomb.disabled = true;
    try {
        hibajegyek = await apiHivas(`${API_URL}/deleteHiba?id=${encodeURIComponent(id)}`,
            { method: 'DELETE' }, 'A törlés sikertelen.');
        elrejtUzenet();
        renderLista();
    } catch (err) {
        megjelenitUzenet(err.message, 'hiba');
        gomb.disabled = false;
    }
}



form.addEventListener('submit', ujHibajegyKuldese);

listaElem.addEventListener('click', (event) => {
    const leptetoGomb = event.target.closest('.lepteto-btn');
    if (leptetoGomb) {
        allapotLeptetese(Number(leptetoGomb.dataset.id), leptetoGomb.dataset.kovetkezo, leptetoGomb);
        return;
    }

    const torlesGomb = event.target.closest('.torles-btn');
    if (torlesGomb) {
        hibajegyTorlese(Number(torlesGomb.dataset.id), torlesGomb);
    }
});

szuroGombok.forEach(gomb => {
    gomb.addEventListener('click', () => {
        szuroGombok.forEach(g => g.classList.remove('aktiv'));
        gomb.classList.add('aktiv');
        aktualisSzuro = gomb.dataset.szuro;
        renderLista();
    });
});


hibajegyekLekerese();