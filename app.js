// Application Sécurité - Logique de calcul des risques

(function() {
    // Récupération des éléments DOM
    const livingSlider = document.getElementById('livingStandard');
    const livingSpan = document.getElementById('livingStandardValue');
    const evaluateBtn = document.getElementById('evaluateBtn');
    const popup = document.getElementById('popup');
    const closeBtn = document.getElementById('closePopup');
    const popupContent = document.getElementById('popupContent');

    // Met à jour l'affichage du slider de niveau de vie
    function updateLivingValue() {
        const val = livingSlider.value;
        let desc = '';
        if (val <= 3) desc = 'modeste';
        else if (val <= 6) desc = 'moyen';
        else desc = 'aisé';
        livingSpan.innerText = `${val}/10 (${desc})`;
    }
    
    livingSlider.addEventListener('input', updateLivingValue);
    updateLivingValue(); // Initialisation

    /**
     * Calcule le score de risque basé sur les paramètres du formulaire
     * @returns {number} Score de risque entre 0 et 100
     */
    function calculateRiskScore() {
        const timeSlot = document.getElementById('timeSlot').value;
        const transport = document.getElementById('transport').value;
        const living = parseInt(livingSlider.value, 10);
        const motive = document.getElementById('motive').value;
        const street = document.getElementById('streetFeeling').value;

        let riskScore = 35; // Base

        // Facteurs d'influence
        if (timeSlot === 'soir') riskScore += 20;
        else if (timeSlot === 'mixte') riskScore += 10;

        if (transport === 'marche') riskScore += 15;
        else if (transport === 'transport') riskScore += 8;
        else if (transport === 'moto') riskScore += 10;

        // Niveau de vie (les quartiers aisés sont plus ciblés)
        if (living >= 8) riskScore += 18;
        else if (living <= 3) riskScore += 8;
        else riskScore += 12;

        if (motive === 'tourisme') riskScore += 12;
        else if (motive === 'commerces') riskScore += 10;

        if (street === 'isole') riskScore += 25;
        else if (street === 'calme') riskScore += 10;

        // Bornage entre 0 et 100
        return Math.min(98, Math.max(12, riskScore));
    }

    /**
     * Génère le contenu HTML de la popup avec les analyses
     * @returns {string} HTML du contenu
     */
    function generatePopupContent() {
        const city = document.getElementById('city').value.trim() || 'cette ville';
        const district = document.getElementById('district').value.trim() || 'ce quartier';
        const timeSlot = document.getElementById('timeSlot').value;
        const transport = document.getElementById('transport').value;
        const street = document.getElementById('streetFeeling').value;
        
        const riskScore = calculateRiskScore();

        // Détermination du niveau de risque
        let riskLevel, riskClass, riskText;
        if (riskScore < 35) {
            riskLevel = 'Faible';
            riskClass = 'risk-low';
            riskText = '🟢 Peu risqué';
        } else if (riskScore < 60) {
            riskLevel = 'Modéré';
            riskClass = 'risk-mid';
            riskText = '🟡 Risque modéré';
        } else {
            riskLevel = 'Élevé';
            riskClass = 'risk-high';
            riskText = '🔴 Risque élevé';
        }

        // Calcul des sous-scores pour les graphiques
        const nightRisk = Math.min(95, riskScore + 15);
        const dayRisk = Math.max(5, riskScore - 25);
        const transportRisk = (transport === 'marche' || transport === 'transport') ? riskScore + 10 : riskScore - 5;
        const confiance = 100 - riskScore;

        // Message conseil personnalisé
        let adviceMessage;
        if (riskScore >= 60) {
            adviceMessage = 'Évitez les zones isolées la nuit, privilégiez les axes principaux. Soyez vigilant avec vos effets personnels.';
        } else if (riskScore >= 35) {
            adviceMessage = 'Quartier modérément exposé. Restez attentif le soir et rangez vos objets de valeur.';
        } else {
            adviceMessage = 'Secteur plutôt calme. Restez prudent mais la vie de quartier est sereine.';
        }

        // Description de l'ambiance
        let ambianceDesc = street === 'anime' ? 'animée, plutôt rassurante' : 
                          (street === 'calme' ? 'calme, vigilance normale' : 'isolé, soyez sur vos gardes');

        // Construction du HTML
        return `
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: space-between;">
                <span class="risk-badge ${riskClass}" style="font-size:1.5rem;">🔒 ${riskText}</span>
                <span style="background:#223a4b; padding: 0.6rem 1.5rem; border-radius: 40px;">
                    <i class="fas fa-map-pin"></i> ${district} (${city})
                </span>
            </div>

            <div class="stats-grid">
                <!-- Diagrammes en barres -->
                <div class="chart-container">
                    <h4><i class="fas fa-sun"></i> Risque jour/nuit</h4>
                    <div class="bar-chart">
                        <div class="bar-item">
                            <span class="bar-label">Jour</span>
                            <div class="bar-fill" style="width: ${dayRisk}%; background: #ffb347;">${dayRisk}%</div>
                        </div>
                        <div class="bar-item">
                            <span class="bar-label">Nuit</span>
                            <div class="bar-fill" style="width: ${nightRisk}%; background: #d9685c;">${nightRisk}%</div>
                        </div>
                        <div class="bar-item">
                            <span class="bar-label">Transports</span>
                            <div class="bar-fill" style="width: ${transportRisk}%; background: #6fa8dc;">${transportRisk}%</div>
                        </div>
                    </div>
                </div>

                <!-- Camembert -->
                <div class="chart-container pie-placeholder">
                    <h4><i class="fas fa-chart-simple"></i> Répartition</h4>
                    <div class="pie-svg" style="background: conic-gradient(#e84545 0% ${riskScore}%, #f3b23a ${riskScore}% ${riskScore+15}%, #2e9a6e ${riskScore+15}% 100%);"></div>
                    <div class="legend">
                        <span style="color:#e84545;">🔴 Vols</span>
                        <span style="color:#f3b23a;">🟡 Incivilités</span>
                        <span style="color:#2e9a6e;">🟢 Calme</span>
                    </div>
                    <p style="margin-top: 8px;">Taux de criminalité violente <br> <strong>${riskScore}%</strong> (simulé)</p>
                </div>
            </div>

            <!-- Conseils -->
            <div class="advice">
                <i class="fas fa-lightbulb" style="color:#ffb347; margin-right: 10px;"></i>
                <strong>Conseils pour ${district} :</strong><br>
                ${adviceMessage}
                <br><br>
                <i class="fas fa-clock"></i> Période critique : ${timeSlot === 'soir' ? 'actuellement soirée/nuit' : 'variable selon affluence'}.
                <br>
                <i class="fas fa-people-group"></i> Ambiance : ${ambianceDesc}.
            </div>

            <!-- Indice de confiance -->
            <div style="margin-top: 1rem; background:#162e3b; border-radius: 2rem; padding: 0.8rem 1.5rem; text-align:center; border:1px solid #3f627b;">
                📊 Indice de confiance quartier : <strong>${confiance}%</strong> • 
                Dernière mise à jour: ${new Date().toLocaleDateString('fr-FR')}
            </div>
        `;
    }

    // Ouvre la popup
    function openPopup() {
        popupContent.innerHTML = generatePopupContent();
        popup.classList.add('active');
        document.body.style.overflow = 'hidden'; // Empêche le scroll
    }

    // Ferme la popup
    function closePopup() {
        popup.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Event listeners
    evaluateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openPopup();
    });

    closeBtn.addEventListener('click', closePopup);

    // Fermeture en cliquant sur l'overlay
    popup.addEventListener('click', (e) => {
        if (e.target === popup) closePopup();
    });

    // Fermeture avec la touche Echap
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popup.classList.contains('active')) {
            closePopup();
        }
    });
})();