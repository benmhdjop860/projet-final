// ==================== BASE DE DONNÉES TEMPORAIRE ====================
let produits = [
    {
        id: 1,
        nom: "Baskets Urbaines Noir & Or",
        prix: 42000,
        vendeur: "Urban Walk",
        image: "image/Baskets Urbaines Noir & Or.jpg"
    },
    {
        id: 2,
        nom: "Chaussures de Running AirFlex",
        prix: 38000,
        vendeur: "SportLine",
        image: "image/chaussure airflex.jpg"
    },
    {
        id: 3,
        nom: "Mocassins Cuir Premium",
        prix: 55000,
        vendeur: "Élégance Dakar",
        image: "image/mocossin.jpg"
    },
    {
        id: 4,
        nom: "Bottines en Cuir Classic",
        prix: 62000,
        vendeur: "Mode & Co",
        image: "image/bottines.jpg"
    },
    {
        id: 5,
        nom: "Sandales Confort été",
        prix: 22000,
        vendeur: "SoleilShop",
        image: "image/Sandales Confort été.jpg"
    },
    {
        id: 6,
        nom: "Sac à dos sport multifonction",
        prix: 29000,
        vendeur: "Active Gear",
        image: "image/Sac à dos sport multifonction.jpg"
    },
    {
        id: 7,
        nom: "chaussettes de sport respirantes",
        prix: 7000,
        vendeur: "FitZone",
        image: "image/chaussettes de sport respirantes.jpg"
    },
    {
        id: 8,
        nom: "Lunettes de soleil design",
        prix: 18000,
        vendeur: "Trend Optique",
        image: "image/Lunettes de soleil design.jpg"
    }
];

let panier = [];
let vendeurs = JSON.parse(localStorage.getItem('vendeurs')) || [];
let currentVendeur = JSON.parse(localStorage.getItem('currentVendeur')) || null;

// ==================== SÉLECTEURS HTML ====================
const sectionAccueil = document.getElementById('section-accueil');
const sectionVendeur = document.getElementById('section-vendeur');
const sectionContact = document.getElementById('section-contact');
const btnAccueil = document.getElementById('btn-accueil');
const btnVendeur = document.getElementById('btn-vendeur');
const btnContact = document.getElementById('btn-contact');
const themeToggle = document.getElementById('theme-toggle');
const sections = [sectionAccueil, sectionVendeur, sectionContact];
const productsContainer = document.getElementById('products-container');
const formProduit = document.getElementById('form-produit');
const formRegister = document.getElementById('form-register');
const formLogin = document.getElementById('form-login');
const sellerStatus = document.getElementById('seller-status');
const sellerLogout = document.getElementById('seller-logout');
const prodVendeurDisplay = document.getElementById('prod-vendeur-display');
const prodVendeurInput = document.getElementById('prod-vendeur');

const cartSidebar = document.getElementById('cart-sidebar');
const overlay = document.getElementById('overlay');
const btnPanier = document.getElementById('btn-panier');
const closeCart = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');

// ==================== SYSTÈME DE NAVIGATION ====================
const navButtons = [btnAccueil, btnVendeur, btnContact];

function setActiveNav(activeBtn) {
    navButtons.forEach(btn => btn.classList.toggle('active', btn === activeBtn));
}

function afficherSection(section) {
    sections.forEach(sec => sec.classList.toggle('hidden', sec !== section));
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

btnAccueil.addEventListener('click', () => {
    afficherSection(sectionAccueil);
    setActiveNav(btnAccueil);
});

btnVendeur.addEventListener('click', () => {
    afficherSection(sectionVendeur);
    setActiveNav(btnVendeur);
});

btnContact.addEventListener('click', () => {
    afficherSection(sectionContact);
    setActiveNav(btnContact);
});

function updateThemeIcon() {
    const icon = themeToggle.querySelector('i');
    if (document.body.classList.contains('light-mode')) {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

function setTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode');
    }
    localStorage.setItem('theme', theme);
    updateThemeIcon();
}

themeToggle.addEventListener('click', () => {
    const currentTheme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
});

const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);

// Ouvrir / Fermer le panier
btnPanier.addEventListener('click', toggleCart);
closeCart.addEventListener('click', toggleCart);
overlay.addEventListener('click', toggleCart);

function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('open');
}

// ==================== AFFICHAGE DES PRODUITS ====================
function afficherProduits() {
    productsContainer.innerHTML = ""; // On vide le conteneur avant de recharger
    
    produits.forEach(produit => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        
        productCard.innerHTML = `
            <img src="${produit.image}" alt="${produit.nom}" class="product-image">
            <div class="product-info">
                <div class="product-vendeur">Par : ${produit.vendeur}</div>
                <h3 class="product-title">${produit.nom}</h3>
                <div class="product-price">${produit.prix.toLocaleString()} FCFA</div>
                <button class="gold-btn" onclick="ajouterAuPanier(${produit.id})">
                    <i class="fas fa-cart-plus"></i> Ajouter au panier
                </button>
            </div>
        `;
        productsContainer.appendChild(productCard);
    });
}

// ==================== LOGIQUE VENDEUR (AJOUT) ====================
formProduit.addEventListener('submit', (e) => {
    e.preventDefault(); // Empêche la page de se racharger automatiquement
    
    const nom = document.getElementById('prod-nom').value;
    const prix = parseFloat(document.getElementById('prod-prix').value);
    let image = document.getElementById('prod-image').value;
    
    // Si aucune image n'est donnée, on met une image par défaut
    if (!image) {
        image = "https://images.unsplash.com/photo-1546213290-e1b492ab3eee?w=500"; 
    }
    
    if (!currentVendeur) {
        alert("Vous devez être connecté en tant que vendeur pour publier un produit.");
        return;
    }

    const vendeur = currentVendeur.boutique;

    // Création du nouvel objet produit
    const nouveauProduit = {
        id: produits.length + 1,
        nom: nom,
        prix: prix,
        vendeur: vendeur,
        image: image
    };
    
    // Ajout dans notre "base de données" locale
    produits.unshift(nouveauProduit); // unshift l'ajoute au début de la liste
    
    // Actualisation de l'affichage et retour à l'accueil
    afficherProduits();
    formProduit.reset(); // Vide les champs du formulaire
    prodVendeurDisplay.value = currentVendeur.boutique;
    prodVendeurInput.value = currentVendeur.boutique;
    btnAccueil.click(); // Redirige automatiquement vers l'accueil
});

formRegister.addEventListener('submit', (e) => {
    e.preventDefault();

    const nom = document.getElementById('seller-name').value.trim();
    const boutique = document.getElementById('seller-shop').value.trim();
    const email = document.getElementById('seller-email').value.trim();
    const password = document.getElementById('seller-password').value;

    if (vendeurs.some(seller => seller.email.toLowerCase() === email.toLowerCase())) {
        alert("Un vendeur existe déjà avec cette adresse email.");
        return;
    }

    const nouveauVendeur = {
        id: vendeurs.length + 1,
        name: nom,
        boutique: boutique,
        email: email,
        password: password
    };

    vendeurs.push(nouveauVendeur);
    localStorage.setItem('vendeurs', JSON.stringify(vendeurs));
    currentVendeur = nouveauVendeur;
    localStorage.setItem('currentVendeur', JSON.stringify(currentVendeur));

    alert("Inscription réussie ! Vous êtes maintenant connecté.");
    formRegister.reset();
    updateSellerPanel();
});

formLogin.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const vendeurTrouve = vendeurs.find(seller => seller.email.toLowerCase() === email.toLowerCase() && seller.password === password);

    if (!vendeurTrouve) {
        alert("Email ou mot de passe incorrect.");
        return;
    }

    currentVendeur = vendeurTrouve;
    localStorage.setItem('currentVendeur', JSON.stringify(currentVendeur));
    alert("Connexion réussie ! Vous pouvez maintenant publier vos produits.");
    formLogin.reset();
    updateSellerPanel();
});

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert("Merci pour votre message. Nous reviendrons vers vous rapidement.");
        contactForm.reset();
    });
}

sellerLogout.addEventListener('click', () => {
    currentVendeur = null;
    localStorage.removeItem('currentVendeur');
    updateSellerPanel();
    alert("Vous êtes déconnecté.");
});

function updateSellerPanel() {
    if (currentVendeur) {
        sellerStatus.innerHTML = `<strong>Connecté :</strong> ${currentVendeur.name} — ${currentVendeur.boutique}`;
        sellerLogout.classList.remove('hidden');
        prodVendeurDisplay.value = currentVendeur.boutique;
        prodVendeurInput.value = currentVendeur.boutique;
    } else {
        sellerStatus.innerHTML = `<span>Aucun vendeur connecté. Inscrivez-vous ou connectez-vous.</span>`;
        sellerLogout.classList.add('hidden');
        prodVendeurDisplay.value = "";
        prodVendeurInput.value = "";
    }
}

updateSellerPanel();


// ==================== LOGIQUE DU PANIER ====================
window.ajouterAuPanier = function(id) {
    const produitTrouve = produits.find(p => p.id === id);
    
    if (produitTrouve) {
        panier.push(produitTrouve);
        mettreAJourPanier();
    }
}

function mettreAJourPanier() {
    // Mettre à jour le compteur de la navbar
    cartCount.innerText = panier.length;
    
    // Vider le conteneur du panier avant réaffichage
    cartItemsContainer.innerHTML = "";
    let total = 0;
    
    panier.forEach((item, index) => {
        total += item.prix;
        
        const cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        cartItem.innerHTML = `
            <div>
                <h4>${item.nom}</h4>
                <small style="color: var(--gold);">${item.prix.toLocaleString()} FCFA</small>
            </div>
            <button onclick="retirerDuPanier(${index})" style="background:none; border:none; color:red; cursor:pointer;">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    cartTotalElement.innerText = `${total.toLocaleString()} FCFA`;
}

window.retirerDuPanier = function(index) {
    panier.splice(index, 1); // Supprime l'élément à l'index donné
    mettreAJourPanier();
}

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (panier.length === 0) {
        alert("Votre panier est vide !");
        return;
    }
    alert("Félicitations ! Votre commande sur SunuShop a été simulée avec succès.");
    panier = [];
    mettreAJourPanier();
    toggleCart();
});

// Lancement de l'affichage au chargement initial du site
afficherProduits();