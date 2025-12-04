document.addEventListener('DOMContentLoaded', () => {
    // --- 1. DOM Elements & Initialization ---
    const modal = document.getElementById('modal');
    const modalContent = document.getElementById('modal-content');
    const modalPlateInput = document.getElementById('modal-plate-input');
    const heroPlateInput = document.getElementById('plate-input');
    const searchInput = document.getElementById("part-search");
    const autocompleteList = document.getElementById("autocomplete-list");
    const partsContainer = document.getElementById("selected-parts-container");
    const phoneInput = document.getElementById('input-phone');
    const emailInput = document.getElementById('input-email');
    const cityInput = document.getElementById('input-city');
    const cityList = document.getElementById('city-autocomplete-list');
    const legalModal = document.getElementById('legal-modal');
    const legalContent = document.getElementById('legal-content');
    const backToTopBtn = document.getElementById('backToTop');

    // Data - Liste dynamique chargée depuis l'API
    let carParts = [];
    let selectedParts = [];

    // Fetch Catalog
    fetch('/api/catalog')
        .then(res => res.json())
        .then(data => {
            carParts = data.map(p => p.name);
            console.log('Catalogue chargé:', carParts.length, 'pièces');
        })
        .catch(err => console.error('Erreur chargement catalogue:', err));

    // --- 2. Helper Functions ---

    // Multi-select Parts
    function renderParts() {
        if (!partsContainer) return;
        partsContainer.innerHTML = '';
        selectedParts.forEach((part, index) => {
            const card = document.createElement('div');
            card.className = 'bg-brand-dark border border-white/10 rounded p-3 flex flex-col gap-2 mb-2';

            // Header: Name + Remove
            const header = document.createElement('div');
            header.className = 'flex justify-between items-center';
            header.innerHTML = `
                <span class="text-white font-bold text-sm">${part.name}</span>
                <button type="button" data-index="${index}" class="remove-part-btn text-gray-400 hover:text-red-500 transition-colors">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;
            card.appendChild(header);

            // Condition Selector
            const conditionDiv = document.createElement('div');
            conditionDiv.className = 'grid grid-cols-2 gap-2'; // Changed to 2 columns

            const conditions = ['Neuf', 'Occasion']; // Removed 'Peu importe'

            conditions.forEach(cond => {
                const isSelected = part.condition === cond;
                const btn = document.createElement('button');
                btn.type = 'button';
                // Removed icons from innerHTML
                btn.className = `text-xs py-2 px-3 rounded border transition-all font-bold ${isSelected ? 'bg-brand-primary border-brand-primary text-white' : 'bg-transparent border-white/10 text-gray-400 hover:bg-white/5'}`;
                btn.innerHTML = cond;
                btn.onclick = () => updatePartCondition(index, cond);
                conditionDiv.appendChild(btn);
            });

            card.appendChild(conditionDiv);
            partsContainer.appendChild(card);
        });

        // Re-attach listeners for remove buttons
        document.querySelectorAll('.remove-part-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.dataset.index);
                removePart(idx);
            });
        });
    }

    function updatePartCondition(index, condition) {
        selectedParts[index].condition = condition;
        renderParts();
    }

    function removePart(index) {
        selectedParts.splice(index, 1);
        renderParts();
    }

    // Toast Notification
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-[110] px-6 py-3 rounded shadow-2xl transform transition-all duration-300 translate-y-[-20px] opacity-0 flex items-center gap-3 font-bold uppercase text-sm ${type === 'success' ? 'bg-brand-success text-white' : 'bg-red-500 text-white'}`;
        toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check' : 'fa-circle-exclamation'}"></i> ${message}`;
        document.body.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-[-20px]', 'opacity-0');
        });

        // Remove after 3s
        setTimeout(() => {
            toast.classList.add('translate-y-[-20px]', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function addPart(partName) {
        // Check if part already exists (by name)
        if (!selectedParts.some(p => p.name === partName)) {
            selectedParts.push({ name: partName, condition: 'Occasion' }); // Default to Occasion
            renderParts();
            showToast(`${partName} ajouté au devis`);
        } else {
            showToast(`${partName} est déjà dans la liste`, 'error');
        }
        if (searchInput) searchInput.value = '';
        if (autocompleteList) {
            autocompleteList.innerHTML = '';
            autocompleteList.classList.add('hidden');
        }
    }

    // Expose addPart to window for external calls if needed (though we use openModalWithContext)
    window.addPart = addPart;

    // --- 3. Modal Logic ---

    window.openModal = function () {
        if (!modal || !modalContent) return;

        // Copie de la plaque si disponible
        if (heroPlateInput && modalPlateInput) {
            modalPlateInput.value = heroPlateInput.value;
            if (modalPlateInput.value) modalPlateInput.dispatchEvent(new Event('input'));
        }

        modal.classList.remove('hidden');
        document.body.classList.add('modal-open');
        setTimeout(() => {
            modal.classList.remove('opacity-0', 'pointer-events-none');
            modalContent.classList.remove('scale-95');
            modalContent.classList.add('scale-100');
        }, 10);
    };

    window.openModalWithContext = function (partName) {
        window.openModal();
        addPart(partName);
    };

    window.closeModal = function () {
        if (!modal || !modalContent) return;
        modalContent.classList.remove('scale-100');
        modalContent.classList.add('scale-95');
        modal.classList.add('opacity-0', 'pointer-events-none');
        document.body.classList.remove('modal-open');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    };

    // Legal Modal
    window.openLegalModal = function () {
        if (!legalModal) return;
        legalModal.classList.remove('hidden');
        document.body.classList.add('modal-open');
        setTimeout(() => {
            legalModal.classList.remove('opacity-0', 'pointer-events-none');
            legalContent.classList.remove('scale-95');
            legalContent.classList.add('scale-100');
        }, 10);
    };

    window.closeLegalModal = function () {
        if (!legalModal) return;
        legalContent.classList.remove('scale-100');
        legalContent.classList.add('scale-95');
        legalModal.classList.add('opacity-0', 'pointer-events-none');
        document.body.classList.remove('modal-open');
        setTimeout(() => legalModal.classList.add('hidden'), 300);
    };

    // --- 4. Event Listeners ---

    // Modal Close on Click Outside / Escape
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) window.closeModal();
        });
        modal.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') window.closeModal();
        });
    }
    if (legalModal) {
        legalModal.addEventListener('click', (e) => {
            if (e.target === legalModal) window.closeLegalModal();
        });
    }

    // Part Search Input
    if (searchInput && autocompleteList) {
        searchInput.addEventListener("input", function (e) {
            const inputValue = this.value;
            autocompleteList.innerHTML = "";
            if (inputValue.length < 3) {
                autocompleteList.classList.add('hidden');
                return;
            }

            let matches = carParts.filter(p => p.toLowerCase().includes(inputValue.toLowerCase()));

            // Sort: StartsWith first, then alphabetical
            matches.sort((a, b) => {
                const aStarts = a.toLowerCase().startsWith(inputValue.toLowerCase());
                const bStarts = b.toLowerCase().startsWith(inputValue.toLowerCase());
                if (aStarts && !bStarts) return -1;
                if (!aStarts && bStarts) return 1;
                return a.localeCompare(b);
            });

            // Custom add
            if (inputValue.length > 1) {
                const customDiv = document.createElement("div");
                customDiv.innerHTML = `Ajouter "<strong>${inputValue}</strong>"`;
                customDiv.className = "p-2 hover:bg-brand-primary cursor-pointer text-white border-b border-white/10";
                customDiv.addEventListener("click", function () {
                    addPart(inputValue);
                });
                autocompleteList.appendChild(customDiv);
            }

            matches.forEach(part => {
                const div = document.createElement("div");
                div.innerHTML = part;
                div.className = "p-2 hover:bg-brand-primary cursor-pointer text-white border-b border-white/10";
                div.addEventListener("click", function () {
                    addPart(part);
                });
                autocompleteList.appendChild(div);
            });

            if (autocompleteList.children.length > 0) {
                autocompleteList.classList.remove('hidden');
            } else {
                autocompleteList.classList.add('hidden');
            }
        });

        searchInput.addEventListener("keydown", function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (this.value.trim()) addPart(this.value.trim());
            }
        });

        document.addEventListener("click", function (e) {
            if (e.target !== searchInput) {
                autocompleteList.innerHTML = "";
                autocompleteList.classList.add("hidden");
            }
        });
    }

    // Plate Formatter
    // Plate Formatter (SIV & FNI)
    const plateFormatter = (e) => {
        let input = e.target;
        let raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); // Keep only alphanumeric
        let formatted = raw;

        // Detect Format Type based on first char
        const isFNI = /^[0-9]/.test(raw); // Starts with digit = FNI (Old)

        if (!isFNI) {
            // --- SIV FORMAT (AA-123-AA) ---
            if (raw.length > 2) formatted = raw.slice(0, 2) + '-' + raw.slice(2);
            if (raw.length > 5) formatted = formatted.slice(0, 6) + '-' + formatted.slice(6);
            formatted = formatted.slice(0, 9); // Max length AA-123-AA

            // Strict SIV Regex
            // (?!SS) -> No start with SS
            // [A-HJ-NP-TV-Z] -> No I, U, O
            const sivRegex = /^(?!SS)[A-HJ-NP-TV-Z]{2}[-][0-9]{3}[-][A-HJ-NP-TV-Z]{2}$/;

            if (sivRegex.test(formatted)) {
                input.classList.add('plate-valid', 'border-brand-success', 'text-brand-success');
                input.classList.remove('border-red-500', 'text-red-500');
            } else {
                input.classList.remove('plate-valid', 'border-brand-success', 'text-brand-success');
                // Optional: Add invalid style if length is full but invalid
                if (formatted.length === 9) input.classList.add('border-red-500', 'text-red-500');
                else input.classList.remove('border-red-500', 'text-red-500');
            }

        } else {
            // --- FNI FORMAT (1234 AB 56) ---
            // Structure: 1-4 digits + space + 2-3 letters + space + 2 digits
            // We need to be smart about where to put spaces.
            // Simple heuristic: 
            // If > 4 chars, assume first block is done.
            // But FNI is variable length. Let's try a best-effort formatter.

            // Regex for full FNI: ^[0-9]{1,4}[ ]?[A-Z]{2,3}[ ]?[0-9]{2}$

            // Formatting logic for FNI is tricky because of variable length.
            // Let's just allow raw typing with spaces if user wants, or try to insert them.
            // A common pattern is: Digits (max 4) - Letters (max 3) - Digits (2)

            // Let's use a simpler approach: Just validate, don't force format too hard for FNI 
            // OR try to insert space after digits and after letters.

            let parts = raw.match(/^([0-9]{1,4})([A-Z]{0,3})([0-9]{0,2})/);
            if (parts) {
                formatted = parts[1];
                if (parts[2]) formatted += ' ' + parts[2];
                if (parts[3]) formatted += ' ' + parts[3];
            }

            const fniRegex = /^[0-9]{1,4}[ ][A-Z]{2,3}[ ][0-9]{2}$/;
            if (fniRegex.test(formatted)) {
                input.classList.add('plate-valid', 'border-brand-success', 'text-brand-success');
                input.classList.remove('border-red-500', 'text-red-500');
            } else {
                input.classList.remove('plate-valid', 'border-brand-success', 'text-brand-success');
            }
        }

        input.value = formatted;
    };
    if (heroPlateInput) heroPlateInput.addEventListener('input', plateFormatter);
    if (modalPlateInput) modalPlateInput.addEventListener('input', plateFormatter);

    // Phone Formatter
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let inputValue = e.target.value.replace(/\D/g, '');
            if (inputValue.length > 10) inputValue = inputValue.substring(0, 10);
            const formatted = inputValue.replace(/(\d{2})(?=\d)/g, '$1 ');
            e.target.value = formatted;
        });
        phoneInput.addEventListener('blur', (e) => {
            let inputValue = e.target.value.replace(/\D/g, '');
            if (inputValue.length === 9 && !inputValue.startsWith('0')) {
                inputValue = '0' + inputValue;
                e.target.value = inputValue.replace(/(\d{2})(?=\d)/g, '$1 ');
            }
        });
    }

    // Email Validation
    if (emailInput) {
        emailInput.addEventListener('input', (e) => {
            const inputValue = e.target.value;
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (inputValue.length > 0) {
                e.target.style.borderColor = regex.test(inputValue) ? '#22c55e' : '#ef4444';
            } else {
                e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            }
        });
    }

    // City Autocomplete
    if (cityInput && cityList) {
        cityInput.addEventListener('input', async (e) => {
            const query = e.target.value;
            if (query.length < 3) {
                cityList.innerHTML = '';
                cityList.classList.add('hidden');
                return;
            }
            try {
                const response = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${query}&type=municipality&limit=5`);
                const data = await response.json();
                cityList.innerHTML = '';
                if (data.features && data.features.length > 0) {
                    cityList.classList.remove('hidden');
                    data.features.forEach(feature => {
                        const div = document.createElement('div');
                        div.innerText = `${feature.properties.city} (${feature.properties.postcode})`;
                        div.addEventListener('click', () => {
                            cityInput.value = `${feature.properties.city} (${feature.properties.postcode})`;
                            cityList.innerHTML = '';
                            cityList.classList.add('hidden');
                        });
                        cityList.appendChild(div);
                    });
                } else {
                    cityList.classList.add('hidden');
                }
            } catch (err) {
                console.error("Erreur API Adresse:", err);
            }
        });
        document.addEventListener('click', (e) => {
            if (e.target !== cityInput) cityList.classList.add('hidden');
        });
    }

    // Back To Top
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });
    }

    // Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.05 });
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

    // Name Auto-capitalize
    const nameInputs = [document.getElementById('input-lastname'), document.getElementById('input-firstname')];
    nameInputs.forEach(input => {
        if (input) {
            input.addEventListener('blur', (e) => {
                if (e.target.value) {
                    e.target.value = e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1).toLowerCase();
                }
            });
        }
    });

    // --- Address Autocomplete (API Adresse) ---
    const addressInput = document.getElementById('input-address');
    const suggestionsBox = document.getElementById('address-suggestions');
    const zipInput = document.getElementById('input-zip');
    // cityInput is already defined at the top
    const streetInput = document.getElementById('input-street');
    const complementInput = document.getElementById('input-complement');
    const manualTrigger = document.getElementById('manual-entry-trigger');
    const manualFields = document.getElementById('manual-address-fields');

    if (manualTrigger && manualFields) {
        manualTrigger.addEventListener('click', () => {
            manualFields.classList.toggle('hidden');
            if (!manualFields.classList.contains('hidden')) {
                // If showing manual fields, focus on Zip
                zipInput.focus();
            }
        });
    }

    if (addressInput) {
        let timeoutId;
        const renderAddressSuggestions = (features) => {
            suggestionsBox.innerHTML = '';
            if (features && features.length > 0) {
                suggestionsBox.classList.remove('hidden');
                features.forEach(feature => {
                    const div = document.createElement('div');
                    div.className = 'p-3 hover:bg-brand-primary hover:text-white cursor-pointer text-sm text-brand-muted transition-colors border-b border-white/5 last:border-0';
                    div.textContent = feature.properties.label;
                    div.addEventListener('click', () => {
                        addressInput.value = feature.properties.label;
                        zipInput.value = feature.properties.postcode;
                        cityInput.value = feature.properties.city;
                        streetInput.value = feature.properties.name; // Street name only
                        suggestionsBox.classList.add('hidden');
                        // Hide manual fields if they were open, as we found an address
                        manualFields.classList.add('hidden');
                    });
                    suggestionsBox.appendChild(div);
                });
            } else {
                suggestionsBox.classList.add('hidden');
            }
        };

        addressInput.addEventListener('input', (e) => {
            clearTimeout(timeoutId);
            const searchQuery = e.target.value;

            if (searchQuery.length < 3) {
                suggestionsBox.classList.add('hidden');
                return;
            }

            timeoutId = setTimeout(async () => {
                try {
                    const response = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(searchQuery)}&limit=5`);
                    const data = await response.json();
                    renderAddressSuggestions(data.features);
                } catch (err) {
                    console.error("Address API Error:", err);
                }
            }, 150);
        });

        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target !== addressInput && e.target !== suggestionsBox) {
                suggestionsBox.classList.add('hidden');
            }
        });
    }

    // Form Submit
    window.handleSubmit = async function (e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerText;

        if (selectedParts.length === 0) {
            showToast("Veuillez sélectionner au moins une pièce.", 'error');
            return;
        }

        // Récupération des données via IDs (Plus robuste)
        const plate = document.getElementById('modal-plate-input').value;
        // const part = document.getElementById('part-search').value; // ANCIEN
        const details = document.getElementById('input-details').value;

        // Condition globale ignorée (gérée par pièce)
        const condition = 'Mixte';

        const lastName = document.getElementById('input-lastname').value;
        const firstName = document.getElementById('input-firstname').value;
        const phone = document.getElementById('input-phone').value;
        const email = document.getElementById('input-email').value;

        // Address Data
        const address = document.getElementById('input-address').value; // Full label or street
        const zip = document.getElementById('input-zip').value;
        const city = document.getElementById('input-city').value;
        const complement = document.getElementById('input-complement').value;

        const cleanPhone = phone.replace(/\s/g, '');
        if (cleanPhone.length !== 10 || !cleanPhone.startsWith('0')) {
            showToast("Le téléphone doit faire 10 chiffres.", 'error');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Envoi...';

        try {
            const response = await fetch('/api/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plate,
                    parts: selectedParts,
                    details,
                    condition,
                    firstName,
                    lastName,
                    phone: cleanPhone,
                    email,
                    address,
                    zip,
                    city,
                    complement
                })
            });

            // Check if response is JSON
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const result = await response.json();
                if (result.success) {
                    const contentDiv = form.parentNode;
                    contentDiv.innerHTML = `
                        <div class="p-12 text-center flex flex-col items-center justify-center h-full fade-up visible">
                            <div class="w-20 h-20 bg-brand-success rounded-full flex items-center justify-center text-white text-4xl mb-6 shadow-glow">
                                <i class="fa-solid fa-check"></i>
                            </div>
                            <h3 class="text-white font-heading font-bold text-2xl uppercase mb-2">Demande Reçue !</h3>
                            <p class="text-brand-muted">Votre dossier n°${result.id} a été créé.</p>
                            <p class="text-brand-muted text-sm mt-2">Un expert vous rappelle sous 4h (heures d'ouverture).</p>
                            <button onclick="location.reload()" class="mt-8 text-sm text-brand-primary hover:text-white underline">Fermer</button>
                        </div>
                    `;
                } else {
                    throw new Error(result.message || "Erreur inconnue.");
                }
            } else {
                // Non-JSON response (e.g. 404 HTML or 500 text)
                const text = await response.text();
                console.error("Non-JSON response:", text);
                throw new Error("Erreur serveur (" + response.status + "). Veuillez réessayer.");
            }

        } catch (error) {
            console.error("Erreur Fetch:", error);
            showToast("Erreur : " + error.message, 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText; // Restore original text (not innerText to keep icon if needed, though originalBtnText is text)
            // Actually originalBtnText was innerText, let's restore the full button state
            submitBtn.innerText = "Envoyer ma demande";
        }
    };
    // --- 5. Cookie Banner ---
    const cookieBanner = document.getElementById('cookie-banner');

    window.acceptCookies = function () {
        localStorage.setItem('cookiesAccepted', 'true');
        if (cookieBanner) {
            cookieBanner.classList.add('translate-y-full', 'opacity-0');
            setTimeout(() => cookieBanner.remove(), 500);
        }
    };

    if (!localStorage.getItem('cookiesAccepted') && cookieBanner) {
        setTimeout(() => {
            cookieBanner.classList.remove('translate-y-full', 'opacity-0');
        }, 2000);
    }

});
