// Password configuration
const CORRECT_PASSWORD = '24/10/25';

// DOM Elements
const passwordScreen = document.getElementById('passwordScreen');
const mainContent = document.getElementById('mainContent');
const passwordInput = document.getElementById('passwordInput');
const loginBtn = document.getElementById('loginBtn');
const errorMessage = document.getElementById('errorMessage');
const ticketsContainer = document.getElementById('ticketsContainer');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.getElementById('modalClose');

// Ticket images (excluding copertina)
const ticketImages = [
    'BIGLIETTI_1.png',
    'BIGLIETTI_2.png',
    'BIGLIETTI_3.png',
    'BIGLIETTI_4.png',
    'BIGLIETTI_5.png',
    'BIGLIETTI_6.png',
    'BIGLIETTI_7.png',
    'BIGLIETTI_8.png',
    'BIGLIETTI_9.png',
    'BIGLIETTI_10.png',
    'BIGLIETTI_11.png',
    'BIGLIETTI_12.png',
    'BIGLIETTI_13.png',
    'BIGLIETTI_14.png',
    'BIGLIETTI_15.png',
    'BIGLIETTI_16.png',
    'BIGLIETTI_17.png',
    'BIGLIETTI_18.png',
    'BIGLIETTI_19.png',
    'BIGLIETTI_20.png',
    'BIGLIETTI_21.png',
    'BIGLIETTI_22.png',
    'BIGLIETTI_23.png'
];

// Check if user is already authenticated
function checkAuth() {
    const isAuthenticated = localStorage.getItem('authenticated') === 'true';
    if (isAuthenticated) {
        showMainContent();
    }
}

// Password validation
function validatePassword() {
    const password = passwordInput.value.trim();
    
    if (password === CORRECT_PASSWORD) {
        localStorage.setItem('authenticated', 'true');
        showMainContent();
        errorMessage.textContent = '';
    } else {
        errorMessage.textContent = 'Password errata. Riprova.';
        passwordInput.value = '';
        passwordInput.focus();
        
        // Shake animation
        passwordInput.style.animation = 'shake 0.5s';
        setTimeout(() => {
            passwordInput.style.animation = '';
        }, 500);
    }
}

// Show main content
async function showMainContent() {
    passwordScreen.classList.add('hidden');
    mainContent.classList.remove('hidden');
    // Carica i dati dal cloud prima di mostrare i ticket
    await loadAllTicketData();
    loadTickets();
}

// Load and display tickets
function loadTickets() {
    ticketsContainer.innerHTML = '';
    
    ticketImages.forEach((imageName, index) => {
        const ticketNumber = index + 1;
        const ticketCard = createTicketCard(ticketNumber, imageName);
        ticketsContainer.appendChild(ticketCard);
    });
}

// Create a ticket card
function createTicketCard(number, imageName) {
    const card = document.createElement('div');
    card.className = 'ticket-card';
    card.dataset.ticketNumber = number;
    
    // Image container
    const imageContainer = document.createElement('div');
    imageContainer.className = 'ticket-image-container';
    
    const img = document.createElement('img');
    img.src = `ticket finiti/${imageName}`;
    img.alt = `Ticket ${number}`;
    img.className = 'ticket-image';
    img.loading = 'lazy';
    
    // Handle image load error
    img.onerror = function() {
        this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200"%3E%3Crect fill="%23f0f0f0" width="300" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3EImmagine non trovata%3C/text%3E%3C/svg%3E';
    };
    
    // Open modal on image click
    img.addEventListener('click', function() {
        openImageModal(this.src);
    });
    
    imageContainer.appendChild(img);
    
    const ticketNumberLabel = document.createElement('div');
    ticketNumberLabel.className = 'ticket-number';
    ticketNumberLabel.textContent = `Ticket #${number}`;
    
    // Checkboxes section
    const checkboxesSection = document.createElement('div');
    checkboxesSection.className = 'checkboxes-section';
    
    const alexCheckbox = createCheckbox('alex', number, 'ALEX');
    const giuliaCheckbox = createCheckbox('giulia', number, 'GIULIA');
    
    checkboxesSection.appendChild(alexCheckbox);
    checkboxesSection.appendChild(giuliaCheckbox);
    
    // Rules section
    const rulesSection = document.createElement('div');
    rulesSection.className = 'rules-section';
    
    const rulesTitle = document.createElement('h3');
    rulesTitle.innerHTML = '📝 Regole Aggiuntive';
    
    const rulesTextarea = document.createElement('textarea');
    rulesTextarea.className = 'rules-textarea';
    rulesTextarea.placeholder = 'Scrivi qui le regole aggiuntive per questo ticket...';
    rulesTextarea.dataset.ticketNumber = number;
    
    // Load saved rules (async)
    loadTicketData(number, 'rules').then(savedRules => {
        if (savedRules) {
            rulesTextarea.value = savedRules;
        }
    });
    
    // Save rules on input
    rulesTextarea.addEventListener('input', function() {
        saveTicketData(number, 'rules', this.value);
    });
    
    rulesSection.appendChild(rulesTitle);
    rulesSection.appendChild(rulesTextarea);
    
    // Assemble card
    card.appendChild(imageContainer);
    card.appendChild(ticketNumberLabel);
    card.appendChild(checkboxesSection);
    card.appendChild(rulesSection);
    
    return card;
}

// Create checkbox element
function createCheckbox(person, ticketNumber, labelText) {
    const checkboxItem = document.createElement('div');
    checkboxItem.className = 'checkbox-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${person}-${ticketNumber}`;
    checkbox.dataset.person = person;
    checkbox.dataset.ticketNumber = ticketNumber;
    
    // Load saved state (async)
    loadTicketData(ticketNumber, person).then(isChecked => {
        if (isChecked) {
            checkbox.checked = true;
            checkboxItem.classList.add('checked');
        }
    });
    
    // Update visual state on change
    checkbox.addEventListener('change', function() {
        if (this.checked) {
            checkboxItem.classList.add('checked');
        } else {
            checkboxItem.classList.remove('checked');
        }
        saveTicketData(ticketNumber, person, this.checked);
    });
    
    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = labelText;
    
    checkboxItem.appendChild(checkbox);
    checkboxItem.appendChild(label);
    
    return checkboxItem;
}

// JSONBin.io API configuration
// IMPORTANTE: Crea un account gratuito su https://jsonbin.io e ottieni la tua API Key
// Poi sostituisci 'YOUR_API_KEY' con la tua chiave
const JSONBIN_API_KEY = '$2a$10$dRPy21GDldAkxNAFrblLyuTPoQCQYZEJAt4T/215CjtuuOvl6yG22'; // Sostituisci con la tua API Key
const JSONBIN_BIN_ID = 'tickets-romantici'; // ID del bin (puoi cambiarlo)
const JSONBIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;
const JSONBIN_URL_LATEST = `${JSONBIN_URL}/latest`;

// Cache per i dati
let ticketsDataCache = {};
let dataLoaded = false;
let saveTimeout = null;

// Load all ticket data from JSONBin.io
async function loadAllTicketData() {
    if (dataLoaded) {
        return ticketsDataCache;
    }
    
    // Se non c'è API key configurata, usa localStorage
    if (JSONBIN_API_KEY === 'YOUR_API_KEY') {
        console.log('API Key non configurata, uso localStorage');
        const localData = localStorage.getItem('ticketsData');
        if (localData) {
            try {
                ticketsDataCache = JSON.parse(localData);
            } catch (e) {
                ticketsDataCache = {};
            }
        } else {
            ticketsDataCache = {};
        }
        dataLoaded = true;
        return ticketsDataCache;
    }
    
    try {
        const response = await fetch(JSONBIN_URL_LATEST, {
            method: 'GET',
            headers: {
                'X-Master-Key': JSONBIN_API_KEY
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            ticketsDataCache = result.record || {};
            // Sincronizza con localStorage
            localStorage.setItem('ticketsData', JSON.stringify(ticketsDataCache));
            dataLoaded = true;
            return ticketsDataCache;
        } else if (response.status === 404) {
            // Bin non esiste ancora, crealo
            console.log('Bin non trovato, verrà creato al primo salvataggio');
            ticketsDataCache = {};
            dataLoaded = true;
            return ticketsDataCache;
        } else {
            throw new Error('Errore nel caricamento dei dati');
        }
    } catch (error) {
        console.error('Errore nel caricamento dei dati:', error);
        // Fallback: carica da localStorage se disponibile
        const localData = localStorage.getItem('ticketsData');
        if (localData) {
            try {
                ticketsDataCache = JSON.parse(localData);
            } catch (e) {
                ticketsDataCache = {};
            }
        } else {
            ticketsDataCache = {};
        }
        dataLoaded = true;
        return ticketsDataCache;
    }
}

// Save ticket data to JSONBin.io
async function saveTicketData(ticketNumber, key, value) {
    // Carica i dati esistenti
    await loadAllTicketData();
    
    // Aggiorna i dati nella cache
    if (!ticketsDataCache[ticketNumber]) {
        ticketsDataCache[ticketNumber] = {};
    }
    ticketsDataCache[ticketNumber][key] = value;
    
    // Salva sempre in localStorage come backup immediato
    localStorage.setItem('ticketsData', JSON.stringify(ticketsDataCache));
    
    // Se non c'è API key configurata, salva solo in localStorage
    if (JSONBIN_API_KEY === 'YOUR_API_KEY') {
        console.log('API Key non configurata, dati salvati solo in localStorage');
        return;
    }
    
    // Debounce: aspetta 500ms prima di salvare per evitare troppe richieste
    if (saveTimeout) {
        clearTimeout(saveTimeout);
    }
    
    saveTimeout = setTimeout(async () => {
        try {
            const response = await fetch(JSONBIN_URL, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Master-Key': JSONBIN_API_KEY
                },
                body: JSON.stringify(ticketsDataCache)
            });
            
            if (!response.ok) {
                // Se il bin non esiste, crealo
                if (response.status === 404) {
                    const createResponse = await fetch('https://api.jsonbin.io/v3/b', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Master-Key': JSONBIN_API_KEY,
                            'X-Bin-Name': JSONBIN_BIN_ID
                        },
                        body: JSON.stringify(ticketsDataCache)
                    });
                    
                    if (createResponse.ok) {
                        console.log('Bin creato e dati salvati con successo');
                    } else {
                        throw new Error('Errore nella creazione del bin');
                    }
                } else {
                    throw new Error('Errore nel salvataggio');
                }
            } else {
                console.log('Dati salvati con successo su JSONBin.io');
            }
        } catch (error) {
            console.error('Errore nel salvataggio dei dati:', error);
            // I dati sono già salvati in localStorage come backup
        }
    }, 500);
}

// Load ticket data
async function loadTicketData(ticketNumber, key) {
    await loadAllTicketData();
    if (ticketsDataCache[ticketNumber] && ticketsDataCache[ticketNumber][key] !== undefined) {
        return ticketsDataCache[ticketNumber][key];
    }
    return null;
}

// Image Modal Functions
function openImageModal(imageSrc) {
    modalImage.src = imageSrc;
    imageModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeImageModal() {
    imageModal.classList.add('hidden');
    document.body.style.overflow = ''; // Restore scrolling
}

// Event Listeners
loginBtn.addEventListener('click', validatePassword);

passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        validatePassword();
    }
});

// Modal event listeners
modalClose.addEventListener('click', closeImageModal);

imageModal.addEventListener('click', function(e) {
    // Close modal if clicking on overlay (not on the image itself)
    if (e.target === imageModal || e.target.classList.contains('modal-overlay')) {
        closeImageModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !imageModal.classList.contains('hidden')) {
        closeImageModal();
    }
});


// Add shake animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
        20%, 40%, 60%, 80% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize
checkAuth();

// Focus password input on load
if (!localStorage.getItem('authenticated')) {
    setTimeout(() => {
        passwordInput.focus();
    }, 100);
}

