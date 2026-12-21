const NIVEAUX = {
    facile:    { max: 50,  essais: 10 },
    moyen:     { max: 100, essais: 7 },
    difficile: { max: 500, essais: 9 }
};

let nombreSecret;
let maxNombre;
let maxEssais;
let essais;
let secondes;
let partieTerminee;
let chrono = null;

const selectNiveau = document.getElementById('niveau');
const champ = document.getElementById('proposition');
const bouton = document.getElementById('valider');
const rejouer = document.getElementById('rejouer');
const message = document.getElementById('message');
const compteur = document.getElementById('essais');
const restants = document.getElementById('restants');
const maxAffiche = document.getElementById('max');
const tempsAffiche = document.getElementById('temps');
const historique = document.getElementById('historique');
const recordAffiche = document.getElementById('record');

function demarrerChrono() {
    if (chrono !== null) return;
    chrono = setInterval(function () {
        secondes++;
        tempsAffiche.textContent = secondes;
    }, 1000);
}

function arreterChrono() {
    clearInterval(chrono);
    chrono = null;
}

function afficherRecord() {
    const record = localStorage.getItem('record-' + selectNiveau.value);
    recordAffiche.textContent = record ? record + ' essai(s)' : '-';
}

function nouvellePartie() {
    const config = NIVEAUX[selectNiveau.value];
    maxNombre = config.max;
    maxEssais = config.essais;

    nombreSecret = Math.floor(Math.random() * maxNombre) + 1;
    essais = 0;
    secondes = 0;
    partieTerminee = false;
    arreterChrono();

    champ.value = '';
    champ.max = maxNombre;
    champ.disabled = false;
    bouton.disabled = false;
    rejouer.hidden = true;
    message.textContent = '';
    message.className = 'message';
    historique.innerHTML = '';
    compteur.textContent = 0;
    tempsAffiche.textContent = 0;
    maxAffiche.textContent = maxNombre;
    restants.textContent = maxEssais;

    afficherRecord();
    champ.focus();
}

function terminer(texte, classe) {
    partieTerminee = true;
    arreterChrono();
    message.textContent = texte;
    message.className = 'message ' + classe;
    champ.disabled = true;
    bouton.disabled = true;
    rejouer.hidden = false;
}

function ajouterHistorique(proposition, resultat) {
    const li = document.createElement('li');
    li.textContent = proposition + ' → ' + resultat;
    historique.prepend(li);
}

function verifier() {
    if (partieTerminee) return;

    const proposition = Number(champ.value);

    if (champ.value === '' || proposition < 1 || proposition > maxNombre) {
        message.textContent = 'Entrez un nombre entre 1 et ' + maxNombre + '.';
        message.className = 'message erreur';
        return;
    }

    demarrerChrono();
    essais++;
    compteur.textContent = essais;
    restants.textContent = maxEssais - essais;

    if (proposition === nombreSecret) {
        ajouterHistorique(proposition, 'Bravo !');

        const cle = 'record-' + selectNiveau.value;
        const record = Number(localStorage.getItem(cle));
        if (!record || essais < record) {
            localStorage.setItem(cle, essais);
            afficherRecord();
        }
        terminer('Bravo ! Trouvé en ' + essais + ' essai(s) et ' + secondes + ' s.', 'succes');
        return;
    }

    const indice = proposition < nombreSecret ? 'Trop petit' : 'Trop grand';
    ajouterHistorique(proposition, indice);

    if (essais >= maxEssais) {
        terminer('Perdu ! Le nombre était ' + nombreSecret + '.', 'erreur');
    } else {
        message.textContent = indice + ' !';
        message.className = 'message';
        champ.value = '';
        champ.focus();
    }
}

bouton.addEventListener('click', verifier);
rejouer.addEventListener('click', nouvellePartie);
selectNiveau.addEventListener('change', nouvellePartie);
champ.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        verifier();
    }
});

nouvellePartie();